const sazumi_express = require("express");
const sazumi_http = require("http");
const sazumi_path = require("path");
const sazumi_fs = require("fs");
const sazumi_os = require("os");
const sazumi_crypto = require("crypto");
const { execFile: sazumi_exec_file } = require("child_process");
const { Server: sazumi_socket_server } = require("socket.io");

const sazumi_app = sazumi_express();
const sazumi_server = sazumi_http.createServer(sazumi_app);
const sazumi_io = new sazumi_socket_server(sazumi_server, {
  maxHttpBufferSize: 8e6,
  cors: { origin: "*" }
});

const sazumi_port = process.env.PORT || 3000;
const sazumi_queue = [];
const sazumi_peers = new Map();
const sazumi_clients = new Map();
const sazumi_sock_to_cid = new Map();
const sazumi_grace_timers = new Map();
const sazumi_drm_store = new Map();

const sazumi_drm_cfg = {
  sazumi_enabled: process.env.SAZUMI_DRM_ENABLED === "true",
  sazumi_key_id: (process.env.SAZUMI_DRM_KEY_ID || "").trim(),
  sazumi_key: (process.env.SAZUMI_DRM_KEY || "").trim(),
  sazumi_widevine_url: (process.env.SAZUMI_DRM_WIDEVINE_URL || "").trim(),
  sazumi_playready_url: (process.env.SAZUMI_DRM_PLAYREADY_URL || "").trim(),
  sazumi_fairplay_url: (process.env.SAZUMI_DRM_FAIRPLAY_URL || "").trim(),
  sazumi_fairplay_cert: (process.env.SAZUMI_DRM_FAIRPLAY_CERT || "").trim(),
  sazumi_auth_header: (process.env.SAZUMI_DRM_AUTH_HEADER || "").trim(),
  sazumi_auth_token: (process.env.SAZUMI_DRM_AUTH_TOKEN || "").trim(),
  sazumi_ffmpeg_bin: process.env.SAZUMI_FFMPEG_BIN || "ffmpeg",
  sazumi_packager_bin: process.env.SAZUMI_PACKAGER_BIN || "packager"
};

const sazumi_drm_is_ready = () => Boolean(
  sazumi_drm_cfg.sazumi_enabled &&
  sazumi_drm_cfg.sazumi_key_id.length === 32 &&
  sazumi_drm_cfg.sazumi_key.length === 32 &&
  (sazumi_drm_cfg.sazumi_widevine_url || sazumi_drm_cfg.sazumi_playready_url || sazumi_drm_cfg.sazumi_fairplay_url)
);

const sazumi_run_bin = (sazumi_bin, sazumi_args) => new Promise((sazumi_res, sazumi_rej) => {
  sazumi_exec_file(sazumi_bin, sazumi_args, { timeout: 25000 }, (sazumi_err) => {
    if (sazumi_err) sazumi_rej(sazumi_err);
    else sazumi_res();
  });
});

const sazumi_get_ram_dir = () => {
  if (sazumi_fs.existsSync("/dev/shm")) return "/dev/shm";
  return sazumi_os.tmpdir();
};

const sazumi_wipe_drm_token = (sazumi_token) => {
  const sazumi_item = sazumi_drm_store.get(sazumi_token);
  if (!sazumi_item) return;
  clearTimeout(sazumi_item.sazumi_timer);
  if (sazumi_item.sazumi_files) {
    Object.values(sazumi_item.sazumi_files).forEach((sazumi_buf) => {
      if (Buffer.isBuffer(sazumi_buf)) sazumi_buf.fill(0);
    });
  }
  sazumi_drm_store.delete(sazumi_token);
};

const sazumi_pack_drm_photo = async (sazumi_data_url) => {
  const sazumi_parts = String(sazumi_data_url || "").split(",");
  if (sazumi_parts.length < 2) throw new Error("invalid_image");
  const sazumi_img_buf = Buffer.from(sazumi_parts[1], "base64");
  const sazumi_token = sazumi_crypto.randomBytes(16).toString("hex");
  const sazumi_work_dir = sazumi_path.join(sazumi_get_ram_dir(), `sazumi_drm_${sazumi_token}`);
  const sazumi_in_img = sazumi_path.join(sazumi_work_dir, "in.jpg");
  const sazumi_raw_mp4 = sazumi_path.join(sazumi_work_dir, "raw.mp4");
  const sazumi_enc_mp4 = sazumi_path.join(sazumi_work_dir, "video.mp4");
  const sazumi_mpd = sazumi_path.join(sazumi_work_dir, "stream.mpd");

  sazumi_fs.mkdirSync(sazumi_work_dir, { recursive: true });
  try {
    sazumi_fs.writeFileSync(sazumi_in_img, sazumi_img_buf);

    await sazumi_run_bin(sazumi_drm_cfg.sazumi_ffmpeg_bin, [
      "-y",
      "-loop", "1",
      "-i", sazumi_in_img,
      "-t", "10",
      "-r", "24",
      "-c:v", "libx264",
      "-preset", "ultrafast",
      "-tune", "stillimage",
      "-pix_fmt", "yuv420p",
      "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2",
      "-movflags", "+frag_keyframe+empty_moov",
      sazumi_raw_mp4
    ]);

    const sazumi_systems = [];
    if (sazumi_drm_cfg.sazumi_widevine_url) sazumi_systems.push("Widevine");
    if (sazumi_drm_cfg.sazumi_playready_url) sazumi_systems.push("PlayReady");
    if (sazumi_drm_cfg.sazumi_fairplay_url) sazumi_systems.push("FairPlay");

    const sazumi_pkg_args = [
      `in=${sazumi_raw_mp4},stream=video,output=${sazumi_enc_mp4}`,
      "--enable_raw_key_encryption",
      "--keys", `label=:key_id=${sazumi_drm_cfg.sazumi_key_id}:key=${sazumi_drm_cfg.sazumi_key}`,
      "--protection_scheme", "cenc",
      "--protection_systems", sazumi_systems.join(","),
      "--mpd_output", sazumi_mpd
    ];

    await sazumi_run_bin(sazumi_drm_cfg.sazumi_packager_bin, sazumi_pkg_args);

    const sazumi_mpd_buf = sazumi_fs.readFileSync(sazumi_mpd);
    const sazumi_vid_buf = sazumi_fs.readFileSync(sazumi_enc_mp4);

    const sazumi_timer = setTimeout(() => sazumi_wipe_drm_token(sazumi_token), 5 * 60 * 1000);
    sazumi_drm_store.set(sazumi_token, {
      sazumi_files: {
        "stream.mpd": sazumi_mpd_buf,
        "video.mp4": sazumi_vid_buf
      },
      sazumi_hits: 0,
      sazumi_timer
    });

    return sazumi_token;
  } finally {
    sazumi_img_buf.fill(0);
    try {
      sazumi_fs.rmSync(sazumi_work_dir, { recursive: true, force: true });
    } catch { }
  }
};

const sazumi_adjectives = [
  "Ghost", "Cipher", "Velvet", "Shadow", "Nova", "Obsidian",
  "Silent", "Lunar", "Stealth", "Vortex", "Prism", "Echo",
  "Zero", "Neon", "Phantom", "Aether", "Drift", "Mirage"
];

const sazumi_nouns = [
  "Fox", "Raven", "Pulse", "Wisp", "Node", "Hawk",
  "Lynx", "Orbit", "Shade", "Spark", "Wolf", "Specter",
  "Viper", "Byte", "Owl", "Vector", "Core", "Mist"
];

const sazumi_gen_alias = () => {
  const sazumi_a = sazumi_adjectives[Math.floor(Math.random() * sazumi_adjectives.length)];
  const sazumi_b = sazumi_nouns[Math.floor(Math.random() * sazumi_nouns.length)];
  const sazumi_n = Math.floor(1000 + Math.random() * 9000);
  return `${sazumi_a}${sazumi_b}-${sazumi_n}`;
};

const sazumi_get_socket = (sazumi_cid) => {
  const sazumi_meta = sazumi_clients.get(sazumi_cid);
  if (!sazumi_meta || !sazumi_meta.sazumi_sid) return null;
  return sazumi_io.sockets.sockets.get(sazumi_meta.sazumi_sid) || null;
};

const sazumi_clear_grace = (sazumi_cid) => {
  const sazumi_t = sazumi_grace_timers.get(sazumi_cid);
  if (sazumi_t) {
    clearTimeout(sazumi_t);
    sazumi_grace_timers.delete(sazumi_cid);
  }
};

const sazumi_broadcast_stats = () => {
  sazumi_io.emit("sazumi_stats", {
    sazumi_online: sazumi_io.engine.clientsCount,
    sazumi_waiting: sazumi_queue.length
  });
};

const sazumi_remove_queue = (sazumi_cid) => {
  const sazumi_idx = sazumi_queue.findIndex((sazumi_item) => sazumi_item.sazumi_cid === sazumi_cid);
  if (sazumi_idx !== -1) sazumi_queue.splice(sazumi_idx, 1);
};

const sazumi_find_common_tag = (sazumi_tags_a, sazumi_tags_b) => {
  if (!sazumi_tags_a.length || !sazumi_tags_b.length) return null;
  return sazumi_tags_a.find((sazumi_t) => sazumi_tags_b.includes(sazumi_t)) || null;
};

const sazumi_detach_pair = (sazumi_cid, sazumi_reason) => {
  const sazumi_partner_cid = sazumi_peers.get(sazumi_cid);
  if (!sazumi_partner_cid) return;
  sazumi_peers.delete(sazumi_cid);
  sazumi_peers.delete(sazumi_partner_cid);
  const sazumi_partner_socket = sazumi_get_socket(sazumi_partner_cid);
  if (sazumi_partner_socket) {
    sazumi_partner_socket.emit("sazumi_peer_left", { sazumi_reason });
  }
};

const sazumi_try_match = (sazumi_entry) => {
  let sazumi_match_idx = -1;
  let sazumi_shared_tag = null;

  for (let sazumi_i = 0; sazumi_i < sazumi_queue.length; sazumi_i++) {
    const sazumi_cand = sazumi_queue[sazumi_i];
    if (sazumi_cand.sazumi_cid === sazumi_entry.sazumi_cid) continue;
    const sazumi_avoid =
      sazumi_queue.length > 1 &&
      (sazumi_cand.sazumi_cid === sazumi_entry.sazumi_last_peer ||
        sazumi_entry.sazumi_cid === sazumi_cand.sazumi_last_peer);
    if (sazumi_avoid) continue;

    const sazumi_common = sazumi_find_common_tag(sazumi_entry.sazumi_tags, sazumi_cand.sazumi_tags);
    if (sazumi_common) {
      sazumi_match_idx = sazumi_i;
      sazumi_shared_tag = sazumi_common;
      break;
    }

    const sazumi_entry_open = sazumi_entry.sazumi_tags.length === 0 || sazumi_entry.sazumi_any;
    const sazumi_cand_open = sazumi_cand.sazumi_tags.length === 0 || sazumi_cand.sazumi_any;
    if (sazumi_entry_open && sazumi_cand_open && sazumi_match_idx === -1) {
      sazumi_match_idx = sazumi_i;
    }
  }

  if (sazumi_match_idx === -1) {
    sazumi_queue.push(sazumi_entry);
    const sazumi_self_socket = sazumi_get_socket(sazumi_entry.sazumi_cid);
    if (sazumi_self_socket) {
      sazumi_self_socket.emit("sazumi_searching", {
        sazumi_tags: sazumi_entry.sazumi_tags
      });
    }
    sazumi_broadcast_stats();
    return;
  }

  const sazumi_partner = sazumi_queue.splice(sazumi_match_idx, 1)[0];
  const sazumi_sock_a = sazumi_get_socket(sazumi_entry.sazumi_cid);
  const sazumi_sock_b = sazumi_get_socket(sazumi_partner.sazumi_cid);

  if (!sazumi_sock_a || !sazumi_sock_b) {
    if (sazumi_sock_a) sazumi_try_match(sazumi_entry);
    if (sazumi_sock_b) sazumi_try_match(sazumi_partner);
    return;
  }

  sazumi_peers.set(sazumi_entry.sazumi_cid, sazumi_partner.sazumi_cid);
  sazumi_peers.set(sazumi_partner.sazumi_cid, sazumi_entry.sazumi_cid);

  const sazumi_meta_a = sazumi_clients.get(sazumi_entry.sazumi_cid);
  const sazumi_meta_b = sazumi_clients.get(sazumi_partner.sazumi_cid);
  if (sazumi_meta_a) sazumi_meta_a.sazumi_last_peer = sazumi_partner.sazumi_cid;
  if (sazumi_meta_b) sazumi_meta_b.sazumi_last_peer = sazumi_entry.sazumi_cid;

  const sazumi_room_token = Math.random().toString(36).slice(2, 10).toUpperCase();

  sazumi_sock_a.emit("sazumi_matched", {
    sazumi_peer_alias: sazumi_partner.sazumi_alias,
    sazumi_peer_avatar: sazumi_partner.sazumi_avatar,
    sazumi_peer_pub: sazumi_partner.sazumi_pub,
    sazumi_shared_tag,
    sazumi_room_token,
    sazumi_initiator: true
  });

  sazumi_sock_b.emit("sazumi_matched", {
    sazumi_peer_alias: sazumi_entry.sazumi_alias,
    sazumi_peer_avatar: sazumi_entry.sazumi_avatar,
    sazumi_peer_pub: sazumi_entry.sazumi_pub,
    sazumi_shared_tag,
    sazumi_room_token,
    sazumi_initiator: false
  });

  sazumi_broadcast_stats();
};

const sazumi_bind_client = (sazumi_socket, sazumi_cid) => {
  const sazumi_clean_cid = String(sazumi_cid || sazumi_socket.id).slice(0, 64);
  sazumi_clear_grace(sazumi_clean_cid);
  const sazumi_existing = sazumi_clients.get(sazumi_clean_cid) || { sazumi_last_peer: null };
  sazumi_existing.sazumi_sid = sazumi_socket.id;
  sazumi_clients.set(sazumi_clean_cid, sazumi_existing);
  sazumi_sock_to_cid.set(sazumi_socket.id, sazumi_clean_cid);
  return sazumi_clean_cid;
};

sazumi_app.set("view engine", "ejs");
sazumi_app.set("views", sazumi_path.join(__dirname, "views"));
sazumi_app.use(sazumi_express.static(sazumi_path.join(__dirname, "public")));

sazumi_app.get("/api/sazumi-drm/config", (sazumi_req, sazumi_res) => {
  sazumi_res.json({
    sazumi_drm_ready: sazumi_drm_is_ready(),
    sazumi_has_widevine: Boolean(sazumi_drm_cfg.sazumi_widevine_url),
    sazumi_has_playready: Boolean(sazumi_drm_cfg.sazumi_playready_url),
    sazumi_has_fairplay: Boolean(sazumi_drm_cfg.sazumi_fairplay_url),
    sazumi_fairplay_cert: sazumi_drm_cfg.sazumi_fairplay_cert
  });
});

sazumi_app.post("/api/sazumi-drm/pack", sazumi_express.json({ limit: "10mb" }), async (sazumi_req, sazumi_res) => {
  if (!sazumi_drm_is_ready()) {
    return sazumi_res.json({ sazumi_ok: false, sazumi_fallback: true });
  }
  try {
    const sazumi_token = await sazumi_pack_drm_photo(sazumi_req.body && sazumi_req.body.sazumi_image);
    return sazumi_res.json({ sazumi_ok: true, sazumi_token });
  } catch {
    return sazumi_res.json({ sazumi_ok: false, sazumi_fallback: true });
  }
});

sazumi_app.get("/api/sazumi-drm/media/:sazumi_token/:sazumi_file", (sazumi_req, sazumi_res) => {
  const sazumi_token = String(sazumi_req.params.sazumi_token || "");
  const sazumi_file = String(sazumi_req.params.sazumi_file || "");
  const sazumi_item = sazumi_drm_store.get(sazumi_token);
  if (!sazumi_item || !sazumi_item.sazumi_files[sazumi_file]) {
    return sazumi_res.status(404).end();
  }

  const sazumi_buf = sazumi_item.sazumi_files[sazumi_file];
  sazumi_res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  sazumi_res.setHeader("Pragma", "no-cache");
  sazumi_res.setHeader("X-Content-Type-Options", "nosniff");
  sazumi_res.setHeader("Content-Type", sazumi_file.endsWith(".mpd") ? "application/dash+xml" : "video/mp4");

  if (sazumi_file === "video.mp4") {
    sazumi_item.sazumi_hits += 1;
    if (sazumi_item.sazumi_hits >= 3) {
      setTimeout(() => sazumi_wipe_drm_token(sazumi_token), 12000);
    }
  }

  const sazumi_range = sazumi_req.headers.range;
  if (sazumi_range && sazumi_file === "video.mp4") {
    const sazumi_parts = sazumi_range.replace(/bytes=/, "").split("-");
    const sazumi_start = parseInt(sazumi_parts[0], 10);
    const sazumi_end = sazumi_parts[1] ? parseInt(sazumi_parts[1], 10) : sazumi_buf.length - 1;
    const sazumi_chunk = sazumi_buf.subarray(sazumi_start, sazumi_end + 1);
    sazumi_res.status(206);
    sazumi_res.setHeader("Accept-Ranges", "bytes");
    sazumi_res.setHeader("Content-Range", `bytes ${sazumi_start}-${sazumi_end}/${sazumi_buf.length}`);
    sazumi_res.setHeader("Content-Length", sazumi_chunk.length);
    return sazumi_res.end(sazumi_chunk);
  }

  sazumi_res.setHeader("Content-Length", sazumi_buf.length);
  return sazumi_res.end(sazumi_buf);
});

sazumi_app.post("/api/sazumi-drm/burn/:sazumi_token", (sazumi_req, sazumi_res) => {
  sazumi_wipe_drm_token(String(sazumi_req.params.sazumi_token || ""));
  return sazumi_res.json({ sazumi_ok: true });
});

sazumi_app.post("/api/sazumi-drm/license/:sazumi_sys", sazumi_express.raw({ type: "*/*", limit: "2mb" }), async (sazumi_req, sazumi_res) => {
  const sazumi_sys = String(sazumi_req.params.sazumi_sys || "");
  const sazumi_map = {
    widevine: sazumi_drm_cfg.sazumi_widevine_url,
    playready: sazumi_drm_cfg.sazumi_playready_url,
    fairplay: sazumi_drm_cfg.sazumi_fairplay_url
  };
  const sazumi_target = sazumi_map[sazumi_sys];
  if (!sazumi_target) return sazumi_res.status(404).end();

  try {
    const sazumi_headers = {
      "Content-Type": sazumi_req.headers["content-type"] || "application/octet-stream"
    };
    if (sazumi_drm_cfg.sazumi_auth_header && sazumi_drm_cfg.sazumi_auth_token) {
      sazumi_headers[sazumi_drm_cfg.sazumi_auth_header] = sazumi_drm_cfg.sazumi_auth_token;
    }
    const sazumi_upstream = await fetch(sazumi_target, {
      method: "POST",
      headers: sazumi_headers,
      body: sazumi_req.body
    });
    const sazumi_ab = await sazumi_upstream.arrayBuffer();
    sazumi_res.status(sazumi_upstream.status);
    sazumi_res.setHeader("Content-Type", sazumi_upstream.headers.get("content-type") || "application/octet-stream");
    return sazumi_res.end(Buffer.from(sazumi_ab));
  } catch {
    return sazumi_res.status(502).end();
  }
});

const sazumi_apk_file_paths = [
  sazumi_path.join(__dirname, "public", "downloads", "sazumi-chat.apk"),
  sazumi_path.join(__dirname, "android-app", "app", "build", "outputs", "apk", "debug", "app-debug.apk")
];

let sazumi_apk_building = null;

const sazumi_find_apk = () => sazumi_apk_file_paths.find((sazumi_p) => sazumi_fs.existsSync(sazumi_p)) || null;

const sazumi_build_apk_on_demand = () => {
  if (sazumi_apk_building) return sazumi_apk_building;
  const sazumi_android_dir = sazumi_path.join(__dirname, "android-app");
  const sazumi_out_dir = sazumi_path.join(__dirname, "public", "downloads");
  const sazumi_out_apk = sazumi_path.join(sazumi_out_dir, "sazumi-chat.apk");
  const sazumi_built_apk = sazumi_path.join(sazumi_android_dir, "app", "build", "outputs", "apk", "debug", "app-debug.apk");

  sazumi_apk_building = new Promise((sazumi_res) => {
    sazumi_exec_file("gradle", ["-p", sazumi_android_dir, "assembleDebug", "--no-daemon"], { timeout: 300000 }, (sazumi_err) => {
      sazumi_apk_building = null;
      if (!sazumi_err && sazumi_fs.existsSync(sazumi_built_apk)) {
        try {
          sazumi_fs.mkdirSync(sazumi_out_dir, { recursive: true });
          sazumi_fs.copyFileSync(sazumi_built_apk, sazumi_out_apk);
          sazumi_res(sazumi_out_apk);
          return;
        } catch { }
      }
      sazumi_res(null);
    });
  });

  return sazumi_apk_building;
};

sazumi_app.get("/api/sazumi-apk/status", (sazumi_req, sazumi_res) => {
  const sazumi_found = sazumi_find_apk();
  if (!sazumi_found) {
    return sazumi_res.json({ sazumi_apk_ready: false, sazumi_apk_size: 0 });
  }
  const sazumi_stat = sazumi_fs.statSync(sazumi_found);
  return sazumi_res.json({ sazumi_apk_ready: true, sazumi_apk_size: sazumi_stat.size });
});

sazumi_app.get("/download/apk", async (sazumi_req, sazumi_res) => {
  let sazumi_found = sazumi_find_apk();
  if (!sazumi_found) {
    sazumi_found = await sazumi_build_apk_on_demand();
  }
  if (!sazumi_found) {
    return sazumi_res.status(503).send("APK is building on Docker deploy. Please try again after container build finishes.");
  }
  sazumi_res.setHeader("Content-Type", "application/vnd.android.package-archive");
  sazumi_res.setHeader("Content-Disposition", 'attachment; filename="Sazumi-Chat.apk"');
  return sazumi_res.sendFile(sazumi_found);
});

sazumi_app.get("/", (sazumi_req, sazumi_res) => {
  sazumi_res.render("index", {
    sazumi_title: "Sazumi Chat - Powered By PT SAZUMI CLOUD INC",
    sazumi_default_alias: sazumi_gen_alias()
  });
});

sazumi_app.use((sazumi_req, sazumi_res) => {
  sazumi_res.status(404).render("404", {
    sazumi_title: "404 - Sazumi Chat - Powered By PT SAZUMI CLOUD INC",
    sazumi_path_url: sazumi_req.originalUrl
  });
});

sazumi_io.on("connection", (sazumi_socket) => {
  sazumi_broadcast_stats();

  sazumi_socket.on("sazumi_register", (sazumi_payload = {}) => {
    sazumi_bind_client(sazumi_socket, sazumi_payload.sazumi_cid);
  });

  sazumi_socket.on("sazumi_resume_session", (sazumi_payload = {}) => {
    const sazumi_cid = sazumi_bind_client(sazumi_socket, sazumi_payload.sazumi_cid);
    const sazumi_partner_cid = sazumi_peers.get(sazumi_cid);
    const sazumi_alive = Boolean(sazumi_partner_cid && (sazumi_get_socket(sazumi_partner_cid) || sazumi_grace_timers.has(sazumi_partner_cid)));
    sazumi_socket.emit("sazumi_resume_result", { sazumi_alive });
  });

  sazumi_socket.on("sazumi_join_queue", (sazumi_payload = {}) => {
    const sazumi_cid = sazumi_bind_client(sazumi_socket, sazumi_payload.sazumi_cid || sazumi_sock_to_cid.get(sazumi_socket.id));
    sazumi_remove_queue(sazumi_cid);
    sazumi_detach_pair(sazumi_cid, "skipped");

    const sazumi_clean_tags = Array.isArray(sazumi_payload.sazumi_tags)
      ? sazumi_payload.sazumi_tags
        .map((sazumi_t) => String(sazumi_t).trim().toLowerCase().slice(0, 20))
        .filter(Boolean)
        .slice(0, 5)
      : [];

    const sazumi_user_meta = sazumi_clients.get(sazumi_cid) || {};
    const sazumi_entry = {
      sazumi_cid,
      sazumi_alias: String(sazumi_payload.sazumi_alias || sazumi_gen_alias()).slice(0, 28),
      sazumi_avatar: String(sazumi_payload.sazumi_avatar || "ph-ghost").slice(0, 32),
      sazumi_pub: sazumi_payload.sazumi_pub || null,
      sazumi_tags: sazumi_clean_tags,
      sazumi_any: Boolean(sazumi_payload.sazumi_any),
      sazumi_last_peer: sazumi_user_meta.sazumi_last_peer || null
    };

    sazumi_try_match(sazumi_entry);
  });

  sazumi_socket.on("sazumi_switch_any", () => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    if (!sazumi_cid) return;
    const sazumi_idx = sazumi_queue.findIndex((sazumi_item) => sazumi_item.sazumi_cid === sazumi_cid);
    if (sazumi_idx === -1) return;
    const sazumi_entry = sazumi_queue.splice(sazumi_idx, 1)[0];
    sazumi_entry.sazumi_any = true;
    sazumi_entry.sazumi_tags = [];
    sazumi_try_match(sazumi_entry);
  });

  sazumi_socket.on("sazumi_cipher_msg", (sazumi_packet) => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    const sazumi_partner_cid = sazumi_peers.get(sazumi_cid);
    if (!sazumi_partner_cid) return;
    const sazumi_partner_socket = sazumi_get_socket(sazumi_partner_cid);
    if (sazumi_partner_socket) {
      sazumi_partner_socket.emit("sazumi_cipher_msg", sazumi_packet);
    }
  });

  sazumi_socket.on("sazumi_activity", (sazumi_data) => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    const sazumi_partner_cid = sazumi_peers.get(sazumi_cid);
    if (!sazumi_partner_cid) return;
    const sazumi_partner_socket = sazumi_get_socket(sazumi_partner_cid);
    if (sazumi_partner_socket) {
      sazumi_partner_socket.emit("sazumi_activity", {
        sazumi_kind: String((sazumi_data && sazumi_data.sazumi_kind) || "idle").slice(0, 20)
      });
    }
  });

  sazumi_socket.on("sazumi_seen", (sazumi_data) => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    const sazumi_partner_cid = sazumi_peers.get(sazumi_cid);
    if (!sazumi_partner_cid) return;
    const sazumi_partner_socket = sazumi_get_socket(sazumi_partner_cid);
    if (sazumi_partner_socket && sazumi_data && Array.isArray(sazumi_data.sazumi_ids)) {
      sazumi_partner_socket.emit("sazumi_seen", {
        sazumi_ids: sazumi_data.sazumi_ids.slice(0, 100)
      });
    }
  });

  sazumi_socket.on("sazumi_vo_opened", (sazumi_data) => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    const sazumi_partner_cid = sazumi_peers.get(sazumi_cid);
    if (!sazumi_partner_cid) return;
    const sazumi_partner_socket = sazumi_get_socket(sazumi_partner_cid);
    if (sazumi_partner_socket && sazumi_data && sazumi_data.sazumi_id) {
      sazumi_partner_socket.emit("sazumi_vo_opened", {
        sazumi_id: String(sazumi_data.sazumi_id).slice(0, 48)
      });
    }
  });

  sazumi_socket.on("sazumi_vo_alert", () => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    const sazumi_partner_cid = sazumi_peers.get(sazumi_cid);
    if (!sazumi_partner_cid) return;
    const sazumi_partner_socket = sazumi_get_socket(sazumi_partner_cid);
    if (sazumi_partner_socket) {
      sazumi_partner_socket.emit("sazumi_vo_alert");
    }
  });

  sazumi_socket.on("sazumi_reaction", (sazumi_data) => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    const sazumi_partner_cid = sazumi_peers.get(sazumi_cid);
    if (!sazumi_partner_cid) return;
    const sazumi_partner_socket = sazumi_get_socket(sazumi_partner_cid);
    if (sazumi_partner_socket) {
      sazumi_partner_socket.emit("sazumi_reaction", sazumi_data);
    }
  });

  sazumi_socket.on("sazumi_delete_msg", (sazumi_data) => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    const sazumi_partner_cid = sazumi_peers.get(sazumi_cid);
    if (!sazumi_partner_cid) return;
    const sazumi_partner_socket = sazumi_get_socket(sazumi_partner_cid);
    if (sazumi_partner_socket) {
      sazumi_partner_socket.emit("sazumi_delete_msg", sazumi_data);
    }
  });

  sazumi_socket.on("sazumi_leave_chat", () => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    if (!sazumi_cid) return;
    sazumi_clear_grace(sazumi_cid);
    sazumi_remove_queue(sazumi_cid);
    sazumi_detach_pair(sazumi_cid, "left");
    sazumi_broadcast_stats();
  });

  sazumi_socket.on("sazumi_report_peer", () => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    if (!sazumi_cid) return;
    sazumi_clear_grace(sazumi_cid);
    sazumi_remove_queue(sazumi_cid);
    sazumi_detach_pair(sazumi_cid, "reported");
    sazumi_broadcast_stats();
  });

  sazumi_socket.on("disconnect", () => {
    const sazumi_cid = sazumi_sock_to_cid.get(sazumi_socket.id);
    sazumi_sock_to_cid.delete(sazumi_socket.id);
    if (!sazumi_cid) {
      sazumi_broadcast_stats();
      return;
    }

    const sazumi_meta = sazumi_clients.get(sazumi_cid);
    if (sazumi_meta && sazumi_meta.sazumi_sid === sazumi_socket.id) {
      sazumi_meta.sazumi_sid = null;
    }

    sazumi_remove_queue(sazumi_cid);

    if (sazumi_peers.has(sazumi_cid)) {
      sazumi_clear_grace(sazumi_cid);
      const sazumi_timer = setTimeout(() => {
        sazumi_grace_timers.delete(sazumi_cid);
        const sazumi_check = sazumi_clients.get(sazumi_cid);
        if (!sazumi_check || !sazumi_check.sazumi_sid) {
          sazumi_detach_pair(sazumi_cid, "disconnected");
          sazumi_clients.delete(sazumi_cid);
          sazumi_broadcast_stats();
        }
      }, 6500);
      sazumi_grace_timers.set(sazumi_cid, sazumi_timer);
    } else {
      sazumi_clients.delete(sazumi_cid);
    }

    sazumi_broadcast_stats();
  });
});

sazumi_server.listen(sazumi_port, () => {
  console.log(` http://localhost:${sazumi_port}`);
});

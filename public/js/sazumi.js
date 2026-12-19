const sazumi_socket = io();

const sazumi_storage_key = "sazumi_session";
const sazumi_cid_key = "sazumi_cid";

const sazumi_get_cid = () => {
  let sazumi_id = sessionStorage.getItem(sazumi_cid_key);
  if (!sazumi_id) {
    sazumi_id = `sz-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(sazumi_cid_key, sazumi_id);
  }
  return sazumi_id;
};

const sazumi_avatars = [
  "ph-ghost", "ph-planet", "ph-cat", "ph-lightning",
  "ph-moon-stars", "ph-alien", "ph-diamond", "ph-mask-happy"
];

const sazumi_adj = [
  "Ghost", "Cipher", "Velvet", "Shadow", "Nova", "Obsidian",
  "Silent", "Lunar", "Stealth", "Vortex", "Prism", "Echo",
  "Zero", "Neon", "Phantom", "Aether", "Drift", "Mirage"
];

const sazumi_noun = [
  "Fox", "Raven", "Pulse", "Wisp", "Node", "Hawk",
  "Lynx", "Orbit", "Shade", "Spark", "Wolf", "Specter"
];

const sazumi_icebreakers = [
  "What song has been on repeat for you lately?",
  "Night owl or early bird?",
  "What is one skill you wish you could download instantly?",
  "Favorite movie you can rewatch anytime?",
  "Coffee, tea, or pure chaos?"
];

const sazumi_ttl_steps = [0, 10, 30, 60];

const sazumi_state = {
  sazumi_cid: sazumi_get_cid(),
  sazumi_in_chat: false,
  sazumi_mode: "idle",
  sazumi_alias: document.getElementById("sazumi_self_alias_display").textContent.trim(),
  sazumi_avatar: sazumi_avatars[Math.floor(Math.random() * sazumi_avatars.length)],
  sazumi_tags: [],
  sazumi_connected: false,
  sazumi_searching: false,
  sazumi_peer_alias: "",
  sazumi_peer_avatar: "ph-user-circle",
  sazumi_shared_tag: null,
  sazumi_keypair: null,
  sazumi_pub_jwk: null,
  sazumi_shared_key: null,
  sazumi_shared_jwk: null,
  sazumi_fingerprint: "----",
  sazumi_ttl_idx: 0,
  sazumi_sound: true,
  sazumi_blur: false,
  sazumi_reply: null,
  sazumi_skip_armed: false,
  sazumi_skip_timer: null,
  sazumi_typing_timer: null,
  sazumi_activity_kind: "idle",
  sazumi_picking_media: false,
  sazumi_unread_ids: [],
  sazumi_audio_ctx: null,
  sazumi_esc_time: 0,
  sazumi_active_actions: null,
  sazumi_pending_delete_id: null,
  sazumi_pending_img: null,
  sazumi_vo_send_mode: false,
  sazumi_vo_open_id: null,
  sazumi_vo_drm_token: null,
  sazumi_vo_drm_mode: false,
  sazumi_drm_cfg: { sazumi_drm_ready: false },
  sazumi_shaka_player: null,
  sazumi_vo_timer: null,
  sazumi_vo_raf: null,
  sazumi_vo_guard_iv: null,
  sazumi_history: [],
  sazumi_recording: false,
  sazumi_recorder: null,
  sazumi_rec_stream: null,
  sazumi_rec_chunks: [],
  sazumi_rec_peaks: [],
  sazumi_rec_start: 0,
  sazumi_rec_iv: null,
  sazumi_rec_raf: null,
  sazumi_rec_ctx: null,
  sazumi_rec_proc: null,
  sazumi_rec_pcm: [],
  sazumi_rec_sample_rate: 44100,
  sazumi_rec_wav_mode: false,
  sazumi_rec_cancel_flag: false,
  sazumi_playing_audio: null,
  sazumi_playing_reset: null
};

const sazumi_el = {
  sazumi_landing: document.getElementById("sazumi_landing"),
  sazumi_chat_view: document.getElementById("sazumi_chat_view"),
  sazumi_online_landing: document.getElementById("sazumi_online_landing"),
  sazumi_nav_start: document.getElementById("sazumi_nav_start"),
  sazumi_start_btn: document.getElementById("sazumi_start_btn"),
  sazumi_reroll_btn: document.getElementById("sazumi_reroll_btn"),
  sazumi_self_alias_display: document.getElementById("sazumi_self_alias_display"),
  sazumi_self_avatar_icon: document.getElementById("sazumi_self_avatar_icon"),
  sazumi_custom_tag: document.getElementById("sazumi_custom_tag"),
  sazumi_selected_tags: document.getElementById("sazumi_selected_tags"),
  sazumi_tag_count: document.getElementById("sazumi_tag_count"),
  sazumi_exit_btn: document.getElementById("sazumi_exit_btn"),
  sazumi_peer_alias: document.getElementById("sazumi_peer_alias"),
  sazumi_peer_avatar_icon: document.getElementById("sazumi_peer_avatar_icon"),
  sazumi_shared_tag_badge: document.getElementById("sazumi_shared_tag_badge"),
  sazumi_status_spin: document.getElementById("sazumi_status_spin"),
  sazumi_status_icon: document.getElementById("sazumi_status_icon"),
  sazumi_status_text: document.getElementById("sazumi_status_text"),
  sazumi_verify_btn: document.getElementById("sazumi_verify_btn"),
  sazumi_ttl_btn: document.getElementById("sazumi_ttl_btn"),
  sazumi_ttl_label: document.getElementById("sazumi_ttl_label"),
  sazumi_sound_btn: document.getElementById("sazumi_sound_btn"),
  sazumi_sound_icon: document.getElementById("sazumi_sound_icon"),
  sazumi_blur_btn: document.getElementById("sazumi_blur_btn"),
  sazumi_menu_btn: document.getElementById("sazumi_menu_btn"),
  sazumi_mobile_menu: document.getElementById("sazumi_mobile_menu"),
  sazumi_m_ttl_btn: document.getElementById("sazumi_m_ttl_btn"),
  sazumi_m_ttl_label: document.getElementById("sazumi_m_ttl_label"),
  sazumi_m_sound_btn: document.getElementById("sazumi_m_sound_btn"),
  sazumi_m_sound_label: document.getElementById("sazumi_m_sound_label"),
  sazumi_m_blur_btn: document.getElementById("sazumi_m_blur_btn"),
  sazumi_m_verify_btn: document.getElementById("sazumi_m_verify_btn"),
  sazumi_blur_shield: document.getElementById("sazumi_blur_shield"),
  sazumi_chat_body: document.getElementById("sazumi_chat_body"),
  sazumi_composer_wrap: document.getElementById("sazumi_composer_wrap"),
  sazumi_skip_btn: document.getElementById("sazumi_skip_btn"),
  sazumi_skip_label: document.getElementById("sazumi_skip_label"),
  sazumi_search_overlay: document.getElementById("sazumi_search_overlay"),
  sazumi_search_sub: document.getElementById("sazumi_search_sub"),
  sazumi_any_btn: document.getElementById("sazumi_any_btn"),
  sazumi_cancel_search_btn: document.getElementById("sazumi_cancel_search_btn"),
  sazumi_messages: document.getElementById("sazumi_messages"),
  sazumi_typing_bar: document.getElementById("sazumi_typing_bar"),
  sazumi_activity_visual: document.getElementById("sazumi_activity_visual"),
  sazumi_activity_label: document.getElementById("sazumi_activity_label"),
  sazumi_ended_bar: document.getElementById("sazumi_ended_bar"),
  sazumi_ended_text: document.getElementById("sazumi_ended_text"),
  sazumi_next_btn: document.getElementById("sazumi_next_btn"),
  sazumi_home_btn: document.getElementById("sazumi_home_btn"),
  sazumi_reply_preview: document.getElementById("sazumi_reply_preview"),
  sazumi_reply_author: document.getElementById("sazumi_reply_author"),
  sazumi_reply_text: document.getElementById("sazumi_reply_text"),
  sazumi_reply_close: document.getElementById("sazumi_reply_close"),
  sazumi_emoji_tray: document.getElementById("sazumi_emoji_tray"),
  sazumi_emoji_btn: document.getElementById("sazumi_emoji_btn"),
  sazumi_ice_inline_btn: document.getElementById("sazumi_ice_inline_btn"),
  sazumi_img_btn: document.getElementById("sazumi_img_btn"),
  sazumi_file_input: document.getElementById("sazumi_file_input"),
  sazumi_msg_input: document.getElementById("sazumi_msg_input"),
  sazumi_composer_normal: document.getElementById("sazumi_composer_normal"),
  sazumi_voice_btn: document.getElementById("sazumi_voice_btn"),
  sazumi_send_btn: document.getElementById("sazumi_send_btn"),
  sazumi_record_bar: document.getElementById("sazumi_record_bar"),
  sazumi_rec_cancel: document.getElementById("sazumi_rec_cancel"),
  sazumi_rec_send: document.getElementById("sazumi_rec_send"),
  sazumi_rec_time: document.getElementById("sazumi_rec_time"),
  sazumi_rec_wave: document.getElementById("sazumi_rec_wave"),
  sazumi_security_modal: document.getElementById("sazumi_security_modal"),
  sazumi_modal_close: document.getElementById("sazumi_modal_close"),
  sazumi_fingerprint_val: document.getElementById("sazumi_fingerprint_val"),
  sazumi_modal_self: document.getElementById("sazumi_modal_self"),
  sazumi_modal_peer: document.getElementById("sazumi_modal_peer"),
  sazumi_copy_fp_btn: document.getElementById("sazumi_copy_fp_btn"),
  sazumi_report_btn: document.getElementById("sazumi_report_btn"),
  sazumi_delete_modal: document.getElementById("sazumi_delete_modal"),
  sazumi_delete_cancel: document.getElementById("sazumi_delete_cancel"),
  sazumi_delete_confirm: document.getElementById("sazumi_delete_confirm"),
  sazumi_img_modal: document.getElementById("sazumi_img_modal"),
  sazumi_img_cancel: document.getElementById("sazumi_img_cancel"),
  sazumi_img_send_vo: document.getElementById("sazumi_img_send_vo"),
  sazumi_img_send_normal: document.getElementById("sazumi_img_send_normal"),
  sazumi_vo_viewer: document.getElementById("sazumi_vo_viewer"),
  sazumi_vo_progress: document.getElementById("sazumi_vo_progress"),
  sazumi_vo_sec: document.getElementById("sazumi_vo_sec"),
  sazumi_vo_close: document.getElementById("sazumi_vo_close"),
  sazumi_vo_stage: document.getElementById("sazumi_vo_stage"),
  sazumi_vo_video: document.getElementById("sazumi_vo_video"),
  sazumi_vo_host: document.getElementById("sazumi_vo_host"),
  sazumi_vo_hint: document.getElementById("sazumi_vo_hint"),
  sazumi_vo_shield: document.getElementById("sazumi_vo_shield"),
  sazumi_vo_footer_note: document.getElementById("sazumi_vo_footer_note"),
  sazumi_lightbox: document.getElementById("sazumi_lightbox"),
  sazumi_lightbox_img: document.getElementById("sazumi_lightbox_img"),
  sazumi_toast_wrap: document.getElementById("sazumi_toast_wrap")
};

const sazumi_has_subtle = () => Boolean(window.crypto && window.crypto.subtle);

const sazumi_vo_vault = (() => {
  const sazumi_store = new Map();
  const sazumi_xor = (sazumi_bytes, sazumi_mask) => {
    const sazumi_out = new Uint8Array(sazumi_bytes.length);
    for (let sazumi_i = 0; sazumi_i < sazumi_bytes.length; sazumi_i++) {
      sazumi_out[sazumi_i] = sazumi_bytes[sazumi_i] ^ sazumi_mask[sazumi_i % sazumi_mask.length];
    }
    return sazumi_out;
  };
  return {
    sazumi_put(sazumi_id, sazumi_data_url) {
      const sazumi_parts = String(sazumi_data_url).split(",");
      const sazumi_mime = (sazumi_parts[0].match(/data:([^;]+);/) || [])[1] || "image/jpeg";
      const sazumi_bin = atob(sazumi_parts[1] || "");
      const sazumi_raw = new Uint8Array(sazumi_bin.length);
      for (let sazumi_i = 0; sazumi_i < sazumi_bin.length; sazumi_i++) {
        sazumi_raw[sazumi_i] = sazumi_bin.charCodeAt(sazumi_i);
      }
      const sazumi_mask = new Uint8Array(32);
      if (window.crypto && crypto.getRandomValues) {
        crypto.getRandomValues(sazumi_mask);
      } else {
        for (let sazumi_i = 0; sazumi_i < 32; sazumi_i++) sazumi_mask[sazumi_i] = Math.floor(Math.random() * 256);
      }
      const sazumi_masked = sazumi_xor(sazumi_raw, sazumi_mask);
      sazumi_raw.fill(0);
      sazumi_store.set(sazumi_id, { sazumi_masked, sazumi_mask, sazumi_mime });
    },
    sazumi_pop_blob(sazumi_id) {
      const sazumi_entry = sazumi_store.get(sazumi_id);
      if (!sazumi_entry) return null;
      sazumi_store.delete(sazumi_id);
      const sazumi_plain = sazumi_xor(sazumi_entry.sazumi_masked, sazumi_entry.sazumi_mask);
      sazumi_entry.sazumi_masked.fill(0);
      sazumi_entry.sazumi_mask.fill(0);
      const sazumi_blob = new Blob([sazumi_plain], { type: sazumi_entry.sazumi_mime });
      sazumi_plain.fill(0);
      return sazumi_blob;
    },
    sazumi_has(sazumi_id) {
      return sazumi_store.has(sazumi_id);
    },
    sazumi_wipe(sazumi_id) {
      const sazumi_entry = sazumi_store.get(sazumi_id);
      if (sazumi_entry) {
        sazumi_entry.sazumi_masked.fill(0);
        sazumi_entry.sazumi_mask.fill(0);
        sazumi_store.delete(sazumi_id);
      }
    },
    sazumi_wipe_all() {
      sazumi_store.forEach((sazumi_entry) => {
        sazumi_entry.sazumi_masked.fill(0);
        sazumi_entry.sazumi_mask.fill(0);
      });
      sazumi_store.clear();
    }
  };
})();

const sazumi_vo_shadow = sazumi_el.sazumi_vo_host.attachShadow({ mode: "closed" });
let sazumi_vo_canvas_ref = null;
let sazumi_vo_bmp_ref = null;
let sazumi_vo_peeking = false;
let sazumi_vo_pt = { sazumi_x: 0, sazumi_y: 0 };
let sazumi_vo_pointers = new Set();
let sazumi_vo_frame = 0;
let sazumi_vo_alerted = false;

const sazumi_is_native_secure = () => Boolean(
  window.SazumiNative &&
  typeof window.SazumiNative.isSecureApp === "function" &&
  window.SazumiNative.isSecureApp()
);

const sazumi_set_native_secure = (sazumi_on) => {
  try {
    if (window.SazumiNative && typeof window.SazumiNative.setSecure === "function") {
      window.SazumiNative.setSecure(Boolean(sazumi_on));
    }
  } catch {}
};

const sazumi_is_devtools_open = () => {
  if (window.innerWidth < 768) return false;
  return (window.outerWidth - window.innerWidth > 170) || (window.outerHeight - window.innerHeight > 170);
};

const sazumi_emit_vo_alert = () => {
  if (!sazumi_state.sazumi_vo_open_id || sazumi_vo_alerted) return;
  sazumi_vo_alerted = true;
  if (sazumi_state.sazumi_connected) {
    sazumi_socket.emit("sazumi_vo_alert");
  }
};

const sazumi_blackout_vo_canvas = () => {
  sazumi_vo_peeking = false;
  sazumi_el.sazumi_vo_hint.style.opacity = "1";
  if (!sazumi_vo_canvas_ref) return;
  try {
    const sazumi_ctx = sazumi_vo_canvas_ref.getContext("2d");
    if (sazumi_ctx) {
      sazumi_ctx.fillStyle = "#060608";
      sazumi_ctx.fillRect(0, 0, sazumi_vo_canvas_ref.width, sazumi_vo_canvas_ref.height);
    }
  } catch {}
};

const sazumi_render_vo_spotlight = () => {
  if (!sazumi_vo_canvas_ref || !sazumi_vo_bmp_ref) return;
  const sazumi_ctx = sazumi_vo_canvas_ref.getContext("2d");
  if (!sazumi_ctx) return;
  const sazumi_w = sazumi_vo_canvas_ref.width;
  const sazumi_h = sazumi_vo_canvas_ref.height;

  sazumi_ctx.fillStyle = "#060608";
  sazumi_ctx.fillRect(0, 0, sazumi_w, sazumi_h);

  if (sazumi_is_native_secure()) {
    sazumi_ctx.drawImage(sazumi_vo_bmp_ref, 0, 0, sazumi_w, sazumi_h);
    return;
  }

  if (!sazumi_vo_peeking || sazumi_vo_pointers.size !== 1) return;

  sazumi_vo_frame = (sazumi_vo_frame + 1) % 2;
  const sazumi_rad = Math.max(58, Math.min(108, Math.round(Math.min(sazumi_w, sazumi_h) * 0.3)));

  sazumi_ctx.save();
  sazumi_ctx.beginPath();
  sazumi_ctx.arc(sazumi_vo_pt.sazumi_x, sazumi_vo_pt.sazumi_y, sazumi_rad, 0, Math.PI * 2);
  sazumi_ctx.clip();

  sazumi_ctx.drawImage(sazumi_vo_bmp_ref, 0, 0, sazumi_w, sazumi_h);

  sazumi_ctx.fillStyle = "rgba(6, 6, 8, 0.24)";
  for (let sazumi_y = sazumi_vo_frame * 2; sazumi_y < sazumi_h; sazumi_y += 4) {
    sazumi_ctx.fillRect(0, sazumi_y, sazumi_w, 1);
  }

  sazumi_ctx.save();
  sazumi_ctx.globalAlpha = 0.14;
  sazumi_ctx.fillStyle = "#ffffff";
  sazumi_ctx.font = "600 12px monospace";
  const sazumi_shift = Math.round((performance.now() / 40) % 90);
  sazumi_ctx.translate(sazumi_vo_pt.sazumi_x, sazumi_vo_pt.sazumi_y);
  sazumi_ctx.rotate(-0.42);
  const sazumi_wm = `${sazumi_state.sazumi_alias} ${sazumi_state.sazumi_fingerprint.slice(0, 9)}`;
  for (let sazumi_wy = -sazumi_rad; sazumi_wy <= sazumi_rad; sazumi_wy += 34) {
    sazumi_ctx.fillText(sazumi_wm, -sazumi_rad - 20 + sazumi_shift * 0.4, sazumi_wy);
  }
  sazumi_ctx.restore();

  const sazumi_edge = sazumi_ctx.createRadialGradient(
    sazumi_vo_pt.sazumi_x, sazumi_vo_pt.sazumi_y, sazumi_rad * 0.58,
    sazumi_vo_pt.sazumi_x, sazumi_vo_pt.sazumi_y, sazumi_rad
  );
  sazumi_edge.addColorStop(0, "rgba(6, 6, 8, 0)");
  sazumi_edge.addColorStop(1, "rgba(6, 6, 8, 0.96)");
  sazumi_ctx.fillStyle = sazumi_edge;
  sazumi_ctx.fillRect(sazumi_vo_pt.sazumi_x - sazumi_rad, sazumi_vo_pt.sazumi_y - sazumi_rad, sazumi_rad * 2, sazumi_rad * 2);

  sazumi_ctx.restore();
};

const sazumi_mark_vo_opened_ui = (sazumi_id) => {
  const sazumi_card = document.querySelector(`[data-vo-id="${sazumi_id}"]`);
  if (sazumi_card) {
    sazumi_card.dataset.voOpened = "true";
    sazumi_card.classList.add("opacity-60");
    sazumi_card.classList.remove("cursor-pointer");
    const sazumi_icon = sazumi_card.querySelector("[data-vo-icon]");
    const sazumi_label = sazumi_card.querySelector("[data-vo-label]");
    const sazumi_sub = sazumi_card.querySelector("[data-vo-sub]");
    if (sazumi_icon) sazumi_icon.className = "ph-bold ph-circle-dashed text-lg text-zinc-400";
    if (sazumi_label) sazumi_label.textContent = "Opened";
    if (sazumi_sub) sazumi_sub.textContent = "Photo vanished";
  }
  const sazumi_hist = sazumi_state.sazumi_history.find((sazumi_m) => sazumi_m.sazumi_id === sazumi_id);
  if (sazumi_hist) {
    sazumi_hist.sazumi_vo_opened = true;
    sazumi_save_session();
  }
};

const sazumi_load_drm_config = async () => {
  try {
    const sazumi_res = await fetch("/api/sazumi-drm/config", { cache: "no-store" });
    if (sazumi_res.ok) {
      sazumi_state.sazumi_drm_cfg = await sazumi_res.json();
    }
  } catch {}
};

const sazumi_drm_tokens_vault = new Map();

const sazumi_close_vo_viewer = () => {
  clearTimeout(sazumi_state.sazumi_vo_timer);
  clearInterval(sazumi_state.sazumi_vo_guard_iv);
  cancelAnimationFrame(sazumi_state.sazumi_vo_raf);
  sazumi_vo_peeking = false;
  sazumi_vo_pointers.clear();
  sazumi_vo_alerted = false;

  if (sazumi_state.sazumi_shaka_player) {
    const sazumi_p = sazumi_state.sazumi_shaka_player;
    sazumi_state.sazumi_shaka_player = null;
    sazumi_p.unload().catch(() => {}).finally(() => sazumi_p.destroy().catch(() => {}));
  }
  sazumi_el.sazumi_vo_video.pause();
  sazumi_el.sazumi_vo_video.removeAttribute("src");
  sazumi_el.sazumi_vo_video.load();
  sazumi_el.sazumi_vo_video.classList.add("hidden");
  sazumi_el.sazumi_vo_host.classList.remove("hidden");

  if (sazumi_state.sazumi_vo_drm_token) {
    const sazumi_burn_tok = sazumi_state.sazumi_vo_drm_token;
    sazumi_state.sazumi_vo_drm_token = null;
    fetch(`/api/sazumi-drm/burn/${encodeURIComponent(sazumi_burn_tok)}`, { method: "POST" }).catch(() => {});
  }
  sazumi_state.sazumi_vo_drm_mode = false;

  if (sazumi_vo_bmp_ref) {
    try {
      if (typeof sazumi_vo_bmp_ref.close === "function") sazumi_vo_bmp_ref.close();
    } catch {}
    sazumi_vo_bmp_ref = null;
  }
  if (sazumi_vo_canvas_ref) {
    try {
      const sazumi_ctx = sazumi_vo_canvas_ref.getContext("2d");
      if (sazumi_ctx) sazumi_ctx.clearRect(0, 0, sazumi_vo_canvas_ref.width, sazumi_vo_canvas_ref.height);
      sazumi_vo_canvas_ref.width = 1;
      sazumi_vo_canvas_ref.height = 1;
    } catch {}
    sazumi_vo_canvas_ref = null;
  }
  sazumi_vo_shadow.innerHTML = "";
  sazumi_el.sazumi_vo_hint.style.opacity = "1";
  sazumi_el.sazumi_vo_hint.classList.remove("hidden");
  sazumi_el.sazumi_vo_viewer.classList.add("hidden");
  sazumi_set_native_secure(false);
  if (sazumi_state.sazumi_vo_open_id) {
    const sazumi_closed_id = sazumi_state.sazumi_vo_open_id;
    sazumi_state.sazumi_vo_open_id = null;
    sazumi_mark_vo_opened_ui(sazumi_closed_id);
    if (sazumi_state.sazumi_activity_kind === "viewing") {
      sazumi_emit_activity("idle");
    }
  }
};

const sazumi_open_drm_viewer = async (sazumi_id, sazumi_token) => {
  if (typeof shaka === "undefined" || !shaka.Player || !shaka.Player.isBrowserSupported()) {
    sazumi_toast("DRM player unavailable", "ph-warning");
    return false;
  }
  sazumi_close_overlays();
  sazumi_stop_active_audio();
  sazumi_set_native_secure(true);
  await new Promise((sazumi_r) => setTimeout(sazumi_r, 80));
  sazumi_state.sazumi_vo_open_id = sazumi_id;
  sazumi_state.sazumi_vo_drm_token = sazumi_token;
  sazumi_state.sazumi_vo_drm_mode = true;
  sazumi_vo_alerted = false;
  sazumi_mark_vo_opened_ui(sazumi_id);
  if (sazumi_state.sazumi_connected) {
    sazumi_socket.emit("sazumi_vo_opened", { sazumi_id });
    sazumi_emit_activity("viewing");
  }

  sazumi_el.sazumi_vo_host.classList.add("hidden");
  sazumi_el.sazumi_vo_hint.classList.add("hidden");
  sazumi_el.sazumi_vo_video.classList.remove("hidden");
  sazumi_el.sazumi_vo_footer_note.textContent = "Hardware DRM stream active. Screen capture protected.";
  sazumi_el.sazumi_vo_viewer.classList.remove("hidden");

  try {
    shaka.polyfill.installAll();
    const sazumi_player = new shaka.Player();
    await sazumi_player.attach(sazumi_el.sazumi_vo_video);
    sazumi_state.sazumi_shaka_player = sazumi_player;

    const sazumi_servers = {};
    if (sazumi_state.sazumi_drm_cfg.sazumi_has_widevine) {
      sazumi_servers["com.widevine.alpha"] = "/api/sazumi-drm/license/widevine";
    }
    if (sazumi_state.sazumi_drm_cfg.sazumi_has_playready) {
      sazumi_servers["com.microsoft.playready"] = "/api/sazumi-drm/license/playready";
    }
    if (sazumi_state.sazumi_drm_cfg.sazumi_has_fairplay) {
      sazumi_servers["com.apple.fps"] = "/api/sazumi-drm/license/fairplay";
    }

    const sazumi_load_with = async (sazumi_wv_rob, sazumi_pr_rob) => {
      const sazumi_advanced = {
        "com.widevine.alpha": {
          videoRobustness: sazumi_wv_rob,
          audioRobustness: sazumi_wv_rob
        },
        "com.microsoft.playready": {
          videoRobustness: sazumi_pr_rob
        }
      };
      if (sazumi_state.sazumi_drm_cfg.sazumi_fairplay_cert) {
        sazumi_advanced["com.apple.fps"] = {
          serverCertificateUri: sazumi_state.sazumi_drm_cfg.sazumi_fairplay_cert
        };
      }
      sazumi_player.configure({
        drm: {
          servers: sazumi_servers,
          advanced: sazumi_advanced
        }
      });
      await sazumi_player.load(`/api/sazumi-drm/media/${encodeURIComponent(sazumi_token)}/stream.mpd`);
    };

    try {
      await sazumi_load_with("HW_SECURE_ALL", "3000");
    } catch {
      await sazumi_load_with("SW_SECURE_CRYPTO", "2000");
    }
    sazumi_el.sazumi_vo_video.play().catch(() => {});
  } catch {
    sazumi_close_vo_viewer();
    sazumi_toast("DRM playback blocked or unavailable", "ph-shield-warning");
    return false;
  }

  const sazumi_limit = 10000;
  const sazumi_started = performance.now();
  const sazumi_tick = (sazumi_now) => {
    if (!sazumi_state.sazumi_vo_open_id) return;
    const sazumi_elapsed = sazumi_now - sazumi_started;
    const sazumi_left = Math.max(0, 1 - sazumi_elapsed / sazumi_limit);
    sazumi_el.sazumi_vo_progress.style.transform = `scaleX(${sazumi_left})`;
    sazumi_el.sazumi_vo_sec.textContent = `${Math.ceil((sazumi_limit - sazumi_elapsed) / 1000)}s`;
    if (sazumi_elapsed >= sazumi_limit) {
      sazumi_close_vo_viewer();
      return;
    }
    sazumi_state.sazumi_vo_raf = requestAnimationFrame(sazumi_tick);
  };
  sazumi_state.sazumi_vo_raf = requestAnimationFrame(sazumi_tick);

  sazumi_state.sazumi_vo_guard_iv = setInterval(() => {
    if (sazumi_is_devtools_open() || document.hidden || !document.hasFocus()) {
      sazumi_emit_vo_alert();
      sazumi_close_vo_viewer();
    }
  }, 220);

  return true;
};

const sazumi_open_vo_viewer = async (sazumi_id) => {
  if (sazumi_is_devtools_open()) {
    sazumi_toast("Close developer tools to view", "ph-shield-warning");
    return;
  }
  const sazumi_drm_tok = sazumi_drm_tokens_vault.get(sazumi_id);
  if (sazumi_drm_tok) {
    sazumi_drm_tokens_vault.delete(sazumi_id);
    await sazumi_open_drm_viewer(sazumi_id, sazumi_drm_tok);
    return;
  }
  const sazumi_blob = sazumi_vo_vault.sazumi_pop_blob(sazumi_id);
  if (!sazumi_blob) {
    sazumi_mark_vo_opened_ui(sazumi_id);
    return;
  }

  const sazumi_native_ok = sazumi_is_native_secure();
  if (sazumi_native_ok) {
    sazumi_set_native_secure(true);
    await new Promise((sazumi_r) => setTimeout(sazumi_r, 80));
  }
  sazumi_el.sazumi_vo_video.classList.add("hidden");
  sazumi_el.sazumi_vo_host.classList.remove("hidden");
  sazumi_el.sazumi_vo_hint.classList.toggle("hidden", sazumi_native_ok);
  sazumi_el.sazumi_vo_footer_note.textContent = sazumi_native_ok
    ? "FLAG_SECURE hardware protection active."
    : "Spotlight shield active. Multi-touch or capture attempts alert the sender.";

  sazumi_close_overlays();
  sazumi_stop_active_audio();
  sazumi_state.sazumi_vo_open_id = sazumi_id;
  sazumi_vo_alerted = false;
  sazumi_vo_peeking = false;
  sazumi_vo_pointers.clear();
  sazumi_mark_vo_opened_ui(sazumi_id);
  if (sazumi_state.sazumi_connected) {
    sazumi_socket.emit("sazumi_vo_opened", { sazumi_id });
    sazumi_emit_activity("viewing");
  }

  const sazumi_setup_canvas = (sazumi_source, sazumi_w, sazumi_h) => {
    const sazumi_max_w = Math.max(240, window.innerWidth - 32);
    const sazumi_max_h = Math.max(240, window.innerHeight - 160);
    const sazumi_scale = Math.min(1, sazumi_max_w / sazumi_w, sazumi_max_h / sazumi_h);
    const sazumi_dw = Math.max(1, Math.round(sazumi_w * sazumi_scale));
    const sazumi_dh = Math.max(1, Math.round(sazumi_h * sazumi_scale));

    const sazumi_canvas = document.createElement("canvas");
    sazumi_canvas.width = sazumi_dw;
    sazumi_canvas.height = sazumi_dh;
    sazumi_canvas.style.cssText = "display:block;border-radius:20px;max-width:100%;max-height:100%;border:1px solid rgba(255,255,255,0.12);pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;";

    const sazumi_block = () => "";
    try {
      Object.defineProperty(sazumi_canvas, "toDataURL", { value: sazumi_block, configurable: false });
      Object.defineProperty(sazumi_canvas, "toBlob", { value: () => {}, configurable: false });
      if ("transferToImageBitmap" in sazumi_canvas) {
        Object.defineProperty(sazumi_canvas, "transferToImageBitmap", { value: () => null, configurable: false });
      }
    } catch {}

    sazumi_vo_shadow.innerHTML = "";
    sazumi_vo_shadow.appendChild(sazumi_canvas);
    sazumi_vo_canvas_ref = sazumi_canvas;
    sazumi_vo_bmp_ref = sazumi_source;
    sazumi_blackout_vo_canvas();
  };

  try {
    if (typeof createImageBitmap === "function") {
      const sazumi_bmp = await createImageBitmap(sazumi_blob);
      sazumi_setup_canvas(sazumi_bmp, sazumi_bmp.width, sazumi_bmp.height);
    } else {
      const sazumi_url = URL.createObjectURL(sazumi_blob);
      await new Promise((sazumi_res, sazumi_rej) => {
        const sazumi_im = new Image();
        sazumi_im.onload = () => {
          const sazumi_off = document.createElement("canvas");
          sazumi_off.width = sazumi_im.naturalWidth;
          sazumi_off.height = sazumi_im.naturalHeight;
          sazumi_off.getContext("2d").drawImage(sazumi_im, 0, 0);
          URL.revokeObjectURL(sazumi_url);
          sazumi_setup_canvas(sazumi_off, sazumi_off.width, sazumi_off.height);
          sazumi_res();
        };
        sazumi_im.onerror = () => {
          URL.revokeObjectURL(sazumi_url);
          sazumi_rej();
        };
        sazumi_im.src = sazumi_url;
      });
    }
  } catch {
    sazumi_close_vo_viewer();
    sazumi_toast("Unable to open photo", "ph-warning");
    return;
  }

  sazumi_el.sazumi_vo_viewer.classList.remove("hidden");
  sazumi_el.sazumi_vo_hint.style.opacity = "1";
  const sazumi_limit = 12000;
  const sazumi_started = performance.now();

  const sazumi_tick = (sazumi_now) => {
    if (!sazumi_state.sazumi_vo_open_id) return;
    const sazumi_elapsed = sazumi_now - sazumi_started;
    const sazumi_left = Math.max(0, 1 - sazumi_elapsed / sazumi_limit);
    sazumi_el.sazumi_vo_progress.style.transform = `scaleX(${sazumi_left})`;
    sazumi_el.sazumi_vo_sec.textContent = `${Math.ceil((sazumi_limit - sazumi_elapsed) / 1000)}s`;
    sazumi_render_vo_spotlight();
    if (sazumi_elapsed >= sazumi_limit) {
      sazumi_close_vo_viewer();
      return;
    }
    sazumi_state.sazumi_vo_raf = requestAnimationFrame(sazumi_tick);
  };
  sazumi_state.sazumi_vo_raf = requestAnimationFrame(sazumi_tick);

  sazumi_state.sazumi_vo_guard_iv = setInterval(() => {
    if (sazumi_is_devtools_open() || document.hidden || !document.hasFocus()) {
      sazumi_emit_vo_alert();
      sazumi_close_vo_viewer();
    }
  }, 180);
};

const sazumi_save_session = () => {
  try {
    if (!sazumi_state.sazumi_in_chat) {
      sessionStorage.removeItem(sazumi_storage_key);
      return;
    }
    const sazumi_snap = {
      sazumi_in_chat: true,
      sazumi_mode: sazumi_state.sazumi_mode,
      sazumi_alias: sazumi_state.sazumi_alias,
      sazumi_avatar: sazumi_state.sazumi_avatar,
      sazumi_tags: sazumi_state.sazumi_tags,
      sazumi_peer_alias: sazumi_state.sazumi_peer_alias,
      sazumi_peer_avatar: sazumi_state.sazumi_peer_avatar,
      sazumi_shared_tag: sazumi_state.sazumi_shared_tag,
      sazumi_shared_jwk: sazumi_state.sazumi_shared_jwk,
      sazumi_fingerprint: sazumi_state.sazumi_fingerprint,
      sazumi_ttl_idx: sazumi_state.sazumi_ttl_idx,
      sazumi_sound: sazumi_state.sazumi_sound,
      sazumi_history: sazumi_state.sazumi_history.slice(-60)
    };
    sessionStorage.setItem(sazumi_storage_key, JSON.stringify(sazumi_snap));
  } catch {}
};

const sazumi_clear_session = () => {
  sazumi_state.sazumi_in_chat = false;
  sazumi_state.sazumi_mode = "idle";
  sazumi_state.sazumi_history = [];
  sazumi_state.sazumi_unread_ids = [];
  sazumi_state.sazumi_activity_kind = "idle";
  sazumi_state.sazumi_picking_media = false;
  sazumi_state.sazumi_shared_jwk = null;
  document.documentElement.classList.remove("sazumi-boot-chat", "sazumi-chat-open");
  sessionStorage.removeItem(sazumi_storage_key);
};

const sazumi_close_overlays = () => {
  sazumi_el.sazumi_mobile_menu.classList.add("hidden");
  sazumi_el.sazumi_emoji_tray.classList.add("hidden");
};

const sazumi_b64_encode = (sazumi_buf) => {
  const sazumi_bytes = new Uint8Array(sazumi_buf);
  let sazumi_bin = "";
  const sazumi_chunk = 0x8000;
  for (let sazumi_i = 0; sazumi_i < sazumi_bytes.length; sazumi_i += sazumi_chunk) {
    sazumi_bin += String.fromCharCode.apply(null, sazumi_bytes.subarray(sazumi_i, sazumi_i + sazumi_chunk));
  }
  return btoa(sazumi_bin);
};

const sazumi_b64_decode = (sazumi_b64) => {
  const sazumi_bin = atob(sazumi_b64);
  const sazumi_bytes = new Uint8Array(sazumi_bin.length);
  for (let sazumi_i = 0; sazumi_i < sazumi_bin.length; sazumi_i++) {
    sazumi_bytes[sazumi_i] = sazumi_bin.charCodeAt(sazumi_i);
  }
  return sazumi_bytes;
};

const sazumi_toast = (sazumi_text, sazumi_icon = "ph-sparkle") => {
  sazumi_el.sazumi_toast_wrap.innerHTML = "";
  const sazumi_node = document.createElement("div");
  sazumi_node.className = "ios-liquid-pill px-4 py-2 text-xs font-semibold text-white flex items-center gap-2 sazumi-msg-anim";
  sazumi_node.innerHTML = `<i class="ph-fill ${sazumi_icon} text-indigo-300 text-sm"></i><span></span>`;
  sazumi_node.querySelector("span").textContent = sazumi_text;
  sazumi_el.sazumi_toast_wrap.appendChild(sazumi_node);
  setTimeout(() => {
    sazumi_node.classList.add("sazumi-burn-out");
    setTimeout(() => sazumi_node.remove(), 260);
  }, 2000);
};

const sazumi_play_tone = (sazumi_freq = 640, sazumi_dur = 0.08) => {
  if (!sazumi_state.sazumi_sound) return;
  try {
    if (!sazumi_state.sazumi_audio_ctx) {
      const sazumi_ac = window.AudioContext || window.webkitAudioContext;
      sazumi_state.sazumi_audio_ctx = new sazumi_ac();
    }
    const sazumi_ctx = sazumi_state.sazumi_audio_ctx;
    const sazumi_osc = sazumi_ctx.createOscillator();
    const sazumi_gain = sazumi_ctx.createGain();
    sazumi_osc.type = "sine";
    sazumi_osc.frequency.setValueAtTime(sazumi_freq, sazumi_ctx.currentTime);
    sazumi_gain.gain.setValueAtTime(0.05, sazumi_ctx.currentTime);
    sazumi_gain.gain.exponentialRampToValueAtTime(0.0001, sazumi_ctx.currentTime + sazumi_dur);
    sazumi_osc.connect(sazumi_gain);
    sazumi_gain.connect(sazumi_ctx.destination);
    sazumi_osc.start();
    sazumi_osc.stop(sazumi_ctx.currentTime + sazumi_dur);
  } catch {}
};

const sazumi_gen_identity = () => {
  const sazumi_a = sazumi_adj[Math.floor(Math.random() * sazumi_adj.length)];
  const sazumi_b = sazumi_noun[Math.floor(Math.random() * sazumi_noun.length)];
  const sazumi_n = Math.floor(1000 + Math.random() * 9000);
  sazumi_state.sazumi_alias = `${sazumi_a}${sazumi_b}-${sazumi_n}`;
  sazumi_state.sazumi_avatar = sazumi_avatars[Math.floor(Math.random() * sazumi_avatars.length)];
  sazumi_el.sazumi_self_alias_display.textContent = sazumi_state.sazumi_alias;
  sazumi_el.sazumi_self_avatar_icon.className = `ph-fill ${sazumi_state.sazumi_avatar} text-xl`;
};

const sazumi_render_tags = () => {
  sazumi_el.sazumi_tag_count.textContent = `${sazumi_state.sazumi_tags.length}/5`;
  document.querySelectorAll(".sazumi-tag-btn").forEach((sazumi_btn) => {
    const sazumi_val = sazumi_btn.dataset.tag;
    sazumi_btn.classList.toggle("sazumi-tag-active", sazumi_state.sazumi_tags.includes(sazumi_val));
  });
  sazumi_el.sazumi_selected_tags.innerHTML = "";
  sazumi_state.sazumi_tags.forEach((sazumi_tag) => {
    const sazumi_chip = document.createElement("button");
    sazumi_chip.type = "button";
    sazumi_chip.className = "ios-liquid-pill sazumi-tag-active px-2.5 py-1 text-[11px] font-medium flex items-center gap-1";
    sazumi_chip.innerHTML = `<span>#${sazumi_tag}</span><i class="ph-bold ph-x text-[10px]"></i>`;
    sazumi_chip.onclick = () => sazumi_toggle_tag(sazumi_tag);
    sazumi_el.sazumi_selected_tags.appendChild(sazumi_chip);
  });
};

const sazumi_toggle_tag = (sazumi_raw) => {
  const sazumi_tag = sazumi_raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 18);
  if (!sazumi_tag) return;
  const sazumi_idx = sazumi_state.sazumi_tags.indexOf(sazumi_tag);
  if (sazumi_idx !== -1) {
    sazumi_state.sazumi_tags.splice(sazumi_idx, 1);
  } else if (sazumi_state.sazumi_tags.length < 5) {
    sazumi_state.sazumi_tags.push(sazumi_tag);
  } else {
    sazumi_toast("Max 5 topics", "ph-warning");
  }
  sazumi_render_tags();
};

const sazumi_gen_keys = async () => {
  if (!sazumi_has_subtle()) {
    sazumi_state.sazumi_keypair = null;
    sazumi_state.sazumi_pub_jwk = { sazumi_fallback: Math.random().toString(36).slice(2) };
    return;
  }
  const sazumi_pair = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey"]
  );
  sazumi_state.sazumi_keypair = sazumi_pair;
  sazumi_state.sazumi_pub_jwk = await crypto.subtle.exportKey("jwk", sazumi_pair.publicKey);
};

const sazumi_derive_secret = async (sazumi_peer_jwk, sazumi_room_token) => {
  if (!sazumi_has_subtle() || !sazumi_peer_jwk || sazumi_peer_jwk.sazumi_fallback) {
    sazumi_state.sazumi_shared_key = null;
    sazumi_state.sazumi_shared_jwk = null;
    sazumi_state.sazumi_fingerprint = `${sazumi_room_token}-LOCAL`;
    return;
  }
  const sazumi_imported = await crypto.subtle.importKey(
    "jwk",
    sazumi_peer_jwk,
    { name: "ECDH", namedCurve: "P-256" },
    true,
    []
  );
  sazumi_state.sazumi_shared_key = await crypto.subtle.deriveKey(
    { name: "ECDH", public: sazumi_imported },
    sazumi_state.sazumi_keypair.privateKey,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
  sazumi_state.sazumi_shared_jwk = await crypto.subtle.exportKey("jwk", sazumi_state.sazumi_shared_key);

  const sazumi_pair_str = [
    `${sazumi_state.sazumi_pub_jwk.x}:${sazumi_state.sazumi_pub_jwk.y}`,
    `${sazumi_peer_jwk.x}:${sazumi_peer_jwk.y}`
  ].sort().join("|");

  const sazumi_hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sazumi_pair_str));
  const sazumi_hex = Array.from(new Uint8Array(sazumi_hash))
    .slice(0, 8)
    .map((sazumi_b) => sazumi_b.toString(16).padStart(2, "0").toUpperCase())
    .join("");
  sazumi_state.sazumi_fingerprint = sazumi_hex.match(/.{1,4}/g).join("-");
};

const sazumi_import_shared_key = async (sazumi_jwk) => {
  if (!sazumi_has_subtle() || !sazumi_jwk) {
    sazumi_state.sazumi_shared_key = null;
    return;
  }
  sazumi_state.sazumi_shared_key = await crypto.subtle.importKey(
    "jwk",
    sazumi_jwk,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
};

const sazumi_encrypt = async (sazumi_obj) => {
  const sazumi_bytes = new TextEncoder().encode(JSON.stringify(sazumi_obj));
  if (!sazumi_state.sazumi_shared_key) {
    return {
      sazumi_cipher: sazumi_b64_encode(sazumi_bytes),
      sazumi_iv: "plain"
    };
  }
  const sazumi_iv = crypto.getRandomValues(new Uint8Array(12));
  const sazumi_encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: sazumi_iv },
    sazumi_state.sazumi_shared_key,
    sazumi_bytes
  );
  return {
    sazumi_cipher: sazumi_b64_encode(sazumi_encrypted),
    sazumi_iv: sazumi_b64_encode(sazumi_iv)
  };
};

const sazumi_decrypt = async (sazumi_packet) => {
  if (!sazumi_state.sazumi_shared_key || sazumi_packet.sazumi_iv === "plain") {
    const sazumi_raw = sazumi_b64_decode(sazumi_packet.sazumi_cipher);
    return JSON.parse(new TextDecoder().decode(sazumi_raw));
  }
  const sazumi_iv = sazumi_b64_decode(sazumi_packet.sazumi_iv);
  const sazumi_data = sazumi_b64_decode(sazumi_packet.sazumi_cipher);
  const sazumi_plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: sazumi_iv },
    sazumi_state.sazumi_shared_key,
    sazumi_data
  );
  return JSON.parse(new TextDecoder().decode(sazumi_plain));
};

const sazumi_format_time = () => {
  const sazumi_d = new Date();
  return sazumi_d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const sazumi_format_dur = (sazumi_sec) => {
  const sazumi_s = Math.max(0, Math.floor(sazumi_sec || 0));
  const sazumi_m = Math.floor(sazumi_s / 60);
  const sazumi_r = sazumi_s % 60;
  return `${sazumi_m}:${String(sazumi_r).padStart(2, "0")}`;
};

const sazumi_sync_send_btn = () => {
  const sazumi_has_text = sazumi_el.sazumi_msg_input.value.trim().length > 0;
  sazumi_el.sazumi_send_btn.classList.toggle("hidden", !sazumi_has_text);
  sazumi_el.sazumi_voice_btn.classList.toggle("hidden", sazumi_has_text);
};

const sazumi_stop_active_audio = () => {
  if (sazumi_state.sazumi_playing_audio) {
    sazumi_state.sazumi_playing_audio.pause();
    sazumi_state.sazumi_playing_audio = null;
  }
  if (sazumi_state.sazumi_playing_reset) {
    sazumi_state.sazumi_playing_reset();
    sazumi_state.sazumi_playing_reset = null;
  }
};

const sazumi_can_read_now = () => (
  sazumi_state.sazumi_connected &&
  !sazumi_el.sazumi_chat_view.classList.contains("hidden") &&
  document.visibilityState === "visible" &&
  document.hasFocus() &&
  !sazumi_state.sazumi_blur
);

const sazumi_flush_seen = () => {
  if (!sazumi_can_read_now() || !sazumi_state.sazumi_unread_ids.length) return;
  const sazumi_batch = [...sazumi_state.sazumi_unread_ids];
  sazumi_state.sazumi_unread_ids = [];
  sazumi_socket.emit("sazumi_seen", { sazumi_ids: sazumi_batch });
};

const sazumi_mark_msgs_seen = (sazumi_ids) => {
  if (!Array.isArray(sazumi_ids) || !sazumi_ids.length) return;
  let sazumi_changed = false;
  sazumi_ids.forEach((sazumi_id) => {
    const sazumi_tick = document.querySelector(`[data-tick-id="${sazumi_id}"]`);
    if (sazumi_tick) {
      sazumi_tick.className = "ph-bold ph-checks text-[12px] text-sky-300 transition-colors";
    }
    const sazumi_hist = sazumi_state.sazumi_history.find((sazumi_m) => sazumi_m.sazumi_id === sazumi_id);
    if (sazumi_hist && !sazumi_hist.sazumi_seen) {
      sazumi_hist.sazumi_seen = true;
      sazumi_changed = true;
    }
  });
  if (sazumi_changed) sazumi_save_session();
};

const sazumi_render_peer_activity = (sazumi_kind) => {
  if (!sazumi_state.sazumi_connected || !sazumi_kind || sazumi_kind === "idle") {
    sazumi_el.sazumi_typing_bar.classList.add("hidden");
    return;
  }
  if (sazumi_kind === "recording") {
    sazumi_el.sazumi_activity_visual.innerHTML = `<span class="sazumi-act-bars"><span class="sazumi-act-bar"></span><span class="sazumi-act-bar"></span><span class="sazumi-act-bar"></span><span class="sazumi-act-bar"></span></span>`;
    sazumi_el.sazumi_activity_label.textContent = "Recording voice...";
  } else if (sazumi_kind === "media") {
    sazumi_el.sazumi_activity_visual.innerHTML = `<span class="sazumi-act-pulse text-violet-300"><i class="ph-fill ph-images text-sm"></i></span>`;
    sazumi_el.sazumi_activity_label.textContent = "Choosing media...";
  } else if (sazumi_kind === "listening") {
    sazumi_el.sazumi_activity_visual.innerHTML = `<span class="sazumi-act-pulse text-sky-300"><i class="ph-fill ph-headphones text-sm"></i></span>`;
    sazumi_el.sazumi_activity_label.textContent = "Listening to voice...";
  } else if (sazumi_kind === "viewing") {
    sazumi_el.sazumi_activity_visual.innerHTML = `<span class="sazumi-act-pulse text-amber-300"><i class="ph-fill ph-eye text-sm"></i></span>`;
    sazumi_el.sazumi_activity_label.textContent = "Viewing photo...";
  } else {
    sazumi_el.sazumi_activity_visual.innerHTML = `<span class="sazumi-type-dots"><span class="sazumi-dot"></span><span class="sazumi-dot"></span><span class="sazumi-dot"></span></span>`;
    sazumi_el.sazumi_activity_label.textContent = "Typing...";
  }
  sazumi_el.sazumi_typing_bar.classList.remove("hidden");
  sazumi_scroll_bottom();
};

const sazumi_emit_activity = (sazumi_kind) => {
  if (!sazumi_state.sazumi_connected) return;
  if (sazumi_state.sazumi_activity_kind === sazumi_kind) return;
  sazumi_state.sazumi_activity_kind = sazumi_kind;
  sazumi_socket.emit("sazumi_activity", { sazumi_kind });
};

const sazumi_cleanup_recorder = () => {
  const sazumi_was_rec = sazumi_state.sazumi_recording;
  sazumi_state.sazumi_recording = false;
  sazumi_state.sazumi_rec_wav_mode = false;
  clearInterval(sazumi_state.sazumi_rec_iv);
  cancelAnimationFrame(sazumi_state.sazumi_rec_raf);
  if (sazumi_state.sazumi_rec_proc) {
    try { sazumi_state.sazumi_rec_proc.disconnect(); } catch {}
    sazumi_state.sazumi_rec_proc = null;
  }
  if (sazumi_state.sazumi_rec_stream) {
    sazumi_state.sazumi_rec_stream.getTracks().forEach((sazumi_t) => sazumi_t.stop());
    sazumi_state.sazumi_rec_stream = null;
  }
  if (sazumi_state.sazumi_rec_ctx) {
    sazumi_state.sazumi_rec_ctx.close().catch(() => {});
    sazumi_state.sazumi_rec_ctx = null;
  }
  sazumi_el.sazumi_record_bar.classList.add("hidden");
  sazumi_el.sazumi_composer_normal.classList.remove("hidden");
  sazumi_sync_send_btn();
  if (sazumi_was_rec && sazumi_state.sazumi_activity_kind === "recording") {
    sazumi_emit_activity("idle");
  }
};

const sazumi_get_mic_stream = () => {
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    return navigator.mediaDevices.getUserMedia({ audio: true });
  }
  const sazumi_legacy =
    navigator.getUserMedia ||
    navigator.webkitGetUserMedia ||
    navigator.mozGetUserMedia ||
    navigator.msGetUserMedia;
  if (sazumi_legacy) {
    return new Promise((sazumi_res, sazumi_rej) => {
      sazumi_legacy.call(navigator, { audio: true }, sazumi_res, sazumi_rej);
    });
  }
  return null;
};

const sazumi_encode_wav = (sazumi_chunks, sazumi_rate) => {
  let sazumi_len = 0;
  for (let sazumi_i = 0; sazumi_i < sazumi_chunks.length; sazumi_i++) {
    sazumi_len += sazumi_chunks[sazumi_i].length;
  }
  const sazumi_buf = new ArrayBuffer(44 + sazumi_len * 2);
  const sazumi_view = new DataView(sazumi_buf);
  const sazumi_write_str = (sazumi_off, sazumi_str) => {
    for (let sazumi_i = 0; sazumi_i < sazumi_str.length; sazumi_i++) {
      sazumi_view.setUint8(sazumi_off + sazumi_i, sazumi_str.charCodeAt(sazumi_i));
    }
  };
  sazumi_write_str(0, "RIFF");
  sazumi_view.setUint32(4, 36 + sazumi_len * 2, true);
  sazumi_write_str(8, "WAVE");
  sazumi_write_str(12, "fmt ");
  sazumi_view.setUint32(16, 16, true);
  sazumi_view.setUint16(20, 1, true);
  sazumi_view.setUint16(22, 1, true);
  sazumi_view.setUint32(24, sazumi_rate, true);
  sazumi_view.setUint32(28, sazumi_rate * 2, true);
  sazumi_view.setUint16(32, 2, true);
  sazumi_view.setUint16(34, 16, true);
  sazumi_write_str(36, "data");
  sazumi_view.setUint32(40, sazumi_len * 2, true);
  let sazumi_offset = 44;
  for (let sazumi_i = 0; sazumi_i < sazumi_chunks.length; sazumi_i++) {
    const sazumi_arr = sazumi_chunks[sazumi_i];
    for (let sazumi_j = 0; sazumi_j < sazumi_arr.length; sazumi_j++) {
      const sazumi_s = Math.max(-1, Math.min(1, sazumi_arr[sazumi_j]));
      sazumi_view.setInt16(sazumi_offset, sazumi_s < 0 ? sazumi_s * 0x8000 : sazumi_s * 0x7fff, true);
      sazumi_offset += 2;
    }
  }
  return new Blob([sazumi_buf], { type: "audio/wav" });
};

const sazumi_pick_mime = () => {
  const sazumi_list = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus"
  ];
  if (typeof MediaRecorder === "undefined") return "";
  return sazumi_list.find((sazumi_m) => MediaRecorder.isTypeSupported(sazumi_m)) || "";
};

const sazumi_normalize_peaks = (sazumi_raw) => {
  const sazumi_count = 28;
  if (!sazumi_raw.length) {
    return Array.from({ length: sazumi_count }, () => 26);
  }
  const sazumi_max = Math.max(...sazumi_raw, 25);
  const sazumi_out = [];
  for (let sazumi_i = 0; sazumi_i < sazumi_count; sazumi_i++) {
    const sazumi_start = Math.floor((sazumi_i / sazumi_count) * sazumi_raw.length);
    const sazumi_end = Math.max(sazumi_start + 1, Math.floor(((sazumi_i + 1) / sazumi_count) * sazumi_raw.length));
    let sazumi_peak = 0;
    for (let sazumi_j = sazumi_start; sazumi_j < sazumi_end && sazumi_j < sazumi_raw.length; sazumi_j++) {
      if (sazumi_raw[sazumi_j] > sazumi_peak) sazumi_peak = sazumi_raw[sazumi_j];
    }
    const sazumi_scaled = Math.round((sazumi_peak / sazumi_max) * 95);
    sazumi_out.push(Math.max(16, Math.min(100, sazumi_scaled)));
  }
  return sazumi_out;
};

const sazumi_start_recording = async () => {
  if (!sazumi_state.sazumi_connected || sazumi_state.sazumi_recording) return;
  sazumi_close_overlays();
  sazumi_stop_active_audio();

  const sazumi_mic_promise = sazumi_get_mic_stream();
  if (!sazumi_mic_promise) {
    sazumi_toast(
      window.isSecureContext ? "Microphone unavailable" : "Use HTTPS for live mic",
      "ph-microphone-slash"
    );
    return;
  }

  try {
    const sazumi_stream = await sazumi_mic_promise;
    sazumi_state.sazumi_rec_stream = sazumi_stream;
    sazumi_state.sazumi_rec_chunks = [];
    sazumi_state.sazumi_rec_peaks = [];
    sazumi_state.sazumi_rec_pcm = [];
    sazumi_state.sazumi_rec_cancel_flag = false;
    sazumi_state.sazumi_recording = true;
    sazumi_state.sazumi_rec_start = Date.now();
    sazumi_state.sazumi_rec_wav_mode = false;

    let sazumi_rec = null;
    if (typeof MediaRecorder !== "undefined") {
      try {
        const sazumi_mime = sazumi_pick_mime();
        sazumi_rec = sazumi_mime ? new MediaRecorder(sazumi_stream, { mimeType: sazumi_mime }) : new MediaRecorder(sazumi_stream);
      } catch {
        sazumi_rec = null;
      }
    }

    sazumi_state.sazumi_recorder = sazumi_rec;

    if (sazumi_rec) {
      sazumi_rec.ondataavailable = (sazumi_ev) => {
        if (sazumi_ev.data && sazumi_ev.data.size > 0) {
          sazumi_state.sazumi_rec_chunks.push(sazumi_ev.data);
        }
      };

      sazumi_rec.onstop = () => {
        const sazumi_was_cancel = sazumi_state.sazumi_rec_cancel_flag;
        const sazumi_dur = Math.max(1, Math.round((Date.now() - sazumi_state.sazumi_rec_start) / 1000));
        const sazumi_peaks = sazumi_normalize_peaks(sazumi_state.sazumi_rec_peaks);
        const sazumi_chunks = sazumi_state.sazumi_rec_chunks;
        sazumi_cleanup_recorder();

        if (sazumi_was_cancel || !sazumi_chunks.length || !sazumi_state.sazumi_connected) return;
        const sazumi_blob = new Blob(sazumi_chunks, { type: sazumi_rec.mimeType || "audio/webm" });
        const sazumi_reader = new FileReader();
        sazumi_reader.onloadend = () => {
          sazumi_send_payload("", null, {
            sazumi_data: sazumi_reader.result,
            sazumi_dur,
            sazumi_peaks
          });
        };
        sazumi_reader.readAsDataURL(sazumi_blob);
      };
    } else {
      sazumi_state.sazumi_rec_wav_mode = true;
    }

    sazumi_el.sazumi_rec_wave.innerHTML = "";
    const sazumi_bar_count = 28;
    const sazumi_bars = [];
    const sazumi_live_ring = new Array(sazumi_bar_count).fill(16);
    for (let sazumi_i = 0; sazumi_i < sazumi_bar_count; sazumi_i++) {
      const sazumi_b = document.createElement("span");
      sazumi_b.className = "sazumi-wave-bar";
      sazumi_b.style.height = "4px";
      sazumi_el.sazumi_rec_wave.appendChild(sazumi_b);
      sazumi_bars.push(sazumi_b);
    }

    try {
      const sazumi_ac = window.AudioContext || window.webkitAudioContext;
      const sazumi_ctx = new sazumi_ac();
      sazumi_state.sazumi_rec_ctx = sazumi_ctx;
      sazumi_state.sazumi_rec_sample_rate = sazumi_ctx.sampleRate || 44100;
      const sazumi_src = sazumi_ctx.createMediaStreamSource(sazumi_stream);
      const sazumi_analyser = sazumi_ctx.createAnalyser();
      sazumi_analyser.fftSize = 256;
      sazumi_analyser.smoothingTimeConstant = 0.65;
      sazumi_src.connect(sazumi_analyser);

      if (sazumi_state.sazumi_rec_wav_mode && sazumi_ctx.createScriptProcessor) {
        const sazumi_proc = sazumi_ctx.createScriptProcessor(4096, 1, 1);
        sazumi_proc.onaudioprocess = (sazumi_ev) => {
          if (!sazumi_state.sazumi_recording) return;
          sazumi_state.sazumi_rec_pcm.push(new Float32Array(sazumi_ev.inputBuffer.getChannelData(0)));
        };
        sazumi_src.connect(sazumi_proc);
        sazumi_proc.connect(sazumi_ctx.destination);
        sazumi_state.sazumi_rec_proc = sazumi_proc;
      }

      const sazumi_time_buf = new Uint8Array(sazumi_analyser.fftSize);
      let sazumi_last_push = 0;

      const sazumi_draw = (sazumi_ts) => {
        if (!sazumi_state.sazumi_recording) return;
        sazumi_analyser.getByteTimeDomainData(sazumi_time_buf);
        let sazumi_sq = 0;
        for (let sazumi_i = 0; sazumi_i < sazumi_time_buf.length; sazumi_i++) {
          const sazumi_norm = (sazumi_time_buf[sazumi_i] - 128) / 128;
          sazumi_sq += sazumi_norm * sazumi_norm;
        }
        const sazumi_rms = Math.sqrt(sazumi_sq / sazumi_time_buf.length);
        const sazumi_level = Math.max(15, Math.min(100, Math.round(sazumi_rms * 380)));

        if (!sazumi_last_push || sazumi_ts - sazumi_last_push >= 55) {
          sazumi_last_push = sazumi_ts;
          sazumi_live_ring.shift();
          sazumi_live_ring.push(sazumi_level);
          sazumi_state.sazumi_rec_peaks.push(sazumi_level);
          for (let sazumi_i = 0; sazumi_i < sazumi_bar_count; sazumi_i++) {
            const sazumi_h = Math.max(4, Math.round((sazumi_live_ring[sazumi_i] / 100) * 24));
            sazumi_bars[sazumi_i].style.height = `${sazumi_h}px`;
          }
        }
        sazumi_state.sazumi_rec_raf = requestAnimationFrame(sazumi_draw);
      };
      sazumi_state.sazumi_rec_raf = requestAnimationFrame(sazumi_draw);
    } catch {}

    sazumi_el.sazumi_rec_time.textContent = "0:00";
    sazumi_el.sazumi_composer_normal.classList.add("hidden");
    sazumi_el.sazumi_record_bar.classList.remove("hidden");
    sazumi_emit_activity("recording");

    if (sazumi_rec) sazumi_rec.start();
    sazumi_state.sazumi_rec_iv = setInterval(() => {
      const sazumi_sec = Math.floor((Date.now() - sazumi_state.sazumi_rec_start) / 1000);
      sazumi_el.sazumi_rec_time.textContent = sazumi_format_dur(sazumi_sec);
      if (sazumi_sec >= 60) {
        sazumi_stop_recording(false);
      }
    }, 250);
  } catch {
    sazumi_cleanup_recorder();
    sazumi_toast("Microphone permission denied", "ph-microphone-slash");
  }
};

const sazumi_stop_recording = (sazumi_cancel = false) => {
  if (!sazumi_state.sazumi_recording) return;
  sazumi_state.sazumi_rec_cancel_flag = sazumi_cancel;
  if (sazumi_state.sazumi_rec_wav_mode) {
    const sazumi_dur = Math.max(1, Math.round((Date.now() - sazumi_state.sazumi_rec_start) / 1000));
    const sazumi_peaks = sazumi_normalize_peaks(sazumi_state.sazumi_rec_peaks);
    const sazumi_pcm = sazumi_state.sazumi_rec_pcm;
    const sazumi_rate = sazumi_state.sazumi_rec_sample_rate;
    sazumi_cleanup_recorder();
    if (sazumi_cancel || !sazumi_pcm.length || !sazumi_state.sazumi_connected) return;
    const sazumi_wav = sazumi_encode_wav(sazumi_pcm, sazumi_rate);
    const sazumi_reader = new FileReader();
    sazumi_reader.onloadend = () => {
      sazumi_send_payload("", null, {
        sazumi_data: sazumi_reader.result,
        sazumi_dur,
        sazumi_peaks
      });
    };
    sazumi_reader.readAsDataURL(sazumi_wav);
    return;
  }
  if (sazumi_state.sazumi_recorder && sazumi_state.sazumi_recorder.state !== "inactive") {
    sazumi_state.sazumi_recorder.stop();
  } else {
    sazumi_cleanup_recorder();
  }
};

const sazumi_scroll_bottom = () => {
  sazumi_el.sazumi_messages.scrollTop = sazumi_el.sazumi_messages.scrollHeight;
};

const sazumi_add_system = (sazumi_text, sazumi_icon = "ph-seal-check") => {
  const sazumi_wrap = document.createElement("div");
  sazumi_wrap.className = "flex justify-center my-1.5 sazumi-msg-anim";
  sazumi_wrap.innerHTML = `<div class="ios-liquid-pill px-3.5 py-1.5 text-[11px] text-zinc-400 flex items-center gap-1.5 max-w-full"><i class="ph-fill ${sazumi_icon} text-emerald-400 text-xs shrink-0"></i><span class="truncate"></span></div>`;
  sazumi_wrap.querySelector("span").textContent = sazumi_text;
  sazumi_el.sazumi_messages.appendChild(sazumi_wrap);
  sazumi_scroll_bottom();
};

const sazumi_schedule_burn = (sazumi_row, sazumi_badge, sazumi_sec, sazumi_msg_id) => {
  let sazumi_left = sazumi_sec;
  sazumi_badge.textContent = `${sazumi_left}s`;
  const sazumi_iv = setInterval(() => {
    sazumi_left -= 1;
    if (sazumi_left <= 0) {
      clearInterval(sazumi_iv);
      sazumi_state.sazumi_history = sazumi_state.sazumi_history.filter((sazumi_m) => sazumi_m.sazumi_id !== sazumi_msg_id);
      sazumi_save_session();
      sazumi_row.classList.add("sazumi-burn-out");
      setTimeout(() => sazumi_row.remove(), 280);
    } else {
      sazumi_badge.textContent = `${sazumi_left}s`;
    }
  }, 1000);
};

const sazumi_set_reply = (sazumi_id, sazumi_preview, sazumi_author = "Message") => {
  sazumi_state.sazumi_reply = {
    sazumi_id,
    sazumi_author,
    sazumi_text: sazumi_preview.slice(0, 80)
  };
  sazumi_el.sazumi_reply_author.textContent = `Replying to ${sazumi_author}`;
  sazumi_el.sazumi_reply_text.textContent = sazumi_state.sazumi_reply.sazumi_text;
  sazumi_el.sazumi_reply_preview.classList.remove("hidden");
  sazumi_el.sazumi_msg_input.focus();
};

const sazumi_clear_reply = () => {
  sazumi_state.sazumi_reply = null;
  sazumi_el.sazumi_reply_preview.classList.add("hidden");
};

const sazumi_apply_reaction = (sazumi_msg_id, sazumi_emoji, sazumi_persist = true) => {
  const sazumi_slot = document.querySelector(`[data-react-slot="${sazumi_msg_id}"]`);
  if (sazumi_slot) {
    sazumi_slot.textContent = sazumi_emoji;
    sazumi_slot.classList.remove("hidden");
  }
  if (sazumi_persist) {
    const sazumi_found = sazumi_state.sazumi_history.find((sazumi_m) => sazumi_m.sazumi_id === sazumi_msg_id);
    if (sazumi_found) {
      sazumi_found.sazumi_react = sazumi_emoji;
      sazumi_save_session();
    }
  }
};

const sazumi_remove_message_dom = (sazumi_msg_id) => {
  sazumi_vo_vault.sazumi_wipe(sazumi_msg_id);
  if (sazumi_state.sazumi_vo_open_id === sazumi_msg_id) sazumi_close_vo_viewer();
  sazumi_state.sazumi_history = sazumi_state.sazumi_history.filter((sazumi_m) => sazumi_m.sazumi_id !== sazumi_msg_id);
  sazumi_save_session();
  const sazumi_row = document.querySelector(`[data-msg-id="${sazumi_msg_id}"]`);
  if (!sazumi_row) return;
  if (sazumi_state.sazumi_reply && sazumi_state.sazumi_reply.sazumi_id === sazumi_msg_id) {
    sazumi_clear_reply();
  }
  sazumi_row.classList.add("sazumi-burn-out");
  setTimeout(() => sazumi_row.remove(), 260);
};

const sazumi_open_delete_confirm = (sazumi_msg_id) => {
  sazumi_state.sazumi_pending_delete_id = sazumi_msg_id;
  sazumi_close_overlays();
  sazumi_el.sazumi_delete_modal.classList.remove("hidden");
};

const sazumi_close_delete_confirm = () => {
  sazumi_state.sazumi_pending_delete_id = null;
  sazumi_el.sazumi_delete_modal.classList.add("hidden");
};

const sazumi_hide_active_actions = () => {
  if (sazumi_state.sazumi_active_actions) {
    sazumi_state.sazumi_active_actions.classList.add("hidden");
    sazumi_state.sazumi_active_actions = null;
  }
};

const sazumi_render_message = (sazumi_msg, sazumi_is_self, sazumi_record = true) => {
  const sazumi_time_str = sazumi_msg.sazumi_time || sazumi_format_time();
  const sazumi_exp = sazumi_msg.sazumi_exp || (sazumi_msg.sazumi_ttl > 0 ? Date.now() + sazumi_msg.sazumi_ttl * 1000 : 0);
  const sazumi_rem = sazumi_exp ? Math.ceil((sazumi_exp - Date.now()) / 1000) : 0;
  if (sazumi_exp && sazumi_rem <= 0) return;

  const sazumi_is_vo = Boolean(sazumi_msg.sazumi_view_once);
  const sazumi_vo_done = Boolean(sazumi_msg.sazumi_vo_opened);

  if (sazumi_is_vo && !sazumi_is_self && !sazumi_vo_done) {
    if (sazumi_msg.sazumi_drm_token) {
      sazumi_drm_tokens_vault.set(sazumi_msg.sazumi_id, sazumi_msg.sazumi_drm_token);
      sazumi_msg.sazumi_drm_token = null;
    } else if (sazumi_msg.sazumi_image) {
      sazumi_vo_vault.sazumi_put(sazumi_msg.sazumi_id, sazumi_msg.sazumi_image);
      sazumi_msg.sazumi_image = null;
    }
  }

  const sazumi_vo_available = sazumi_vo_vault.sazumi_has(sazumi_msg.sazumi_id) || sazumi_drm_tokens_vault.has(sazumi_msg.sazumi_id);

  if (sazumi_record) {
    sazumi_state.sazumi_history.push({
      sazumi_id: sazumi_msg.sazumi_id,
      sazumi_text: sazumi_msg.sazumi_text || "",
      sazumi_image: sazumi_is_vo ? null : (sazumi_msg.sazumi_image || null),
      sazumi_view_once: sazumi_is_vo,
      sazumi_vo_opened: sazumi_is_vo ? (sazumi_vo_done || (!sazumi_is_self && !sazumi_vo_available)) : false,
      sazumi_audio: sazumi_msg.sazumi_audio || null,
      sazumi_ttl: sazumi_msg.sazumi_ttl || 0,
      sazumi_exp,
      sazumi_reply: sazumi_msg.sazumi_reply || null,
      sazumi_is_self,
      sazumi_time: sazumi_time_str,
      sazumi_react: sazumi_msg.sazumi_react || "",
      sazumi_seen: Boolean(sazumi_msg.sazumi_seen)
    });
    sazumi_save_session();
  }

  const sazumi_has_img = Boolean(!sazumi_is_vo && sazumi_msg.sazumi_image);
  const sazumi_has_audio = Boolean(sazumi_msg.sazumi_audio && sazumi_msg.sazumi_audio.sazumi_data);
  const sazumi_img_only = sazumi_has_img && !sazumi_msg.sazumi_text && !sazumi_has_audio;

  const sazumi_row = document.createElement("div");
  sazumi_row.className = `flex flex-col ${sazumi_is_self ? "items-end" : "items-start"} sazumi-msg-anim`;
  sazumi_row.dataset.msgId = sazumi_msg.sazumi_id;

  const sazumi_bubble = document.createElement("div");
  sazumi_bubble.className = sazumi_img_only
    ? `w-fit max-w-[250px] sm:max-w-[300px] ios-liquid-bubble ${sazumi_is_self ? "ios-liquid-bubble-self rounded-br-md" : "rounded-bl-md"} p-1.5 cursor-pointer`
    : `${sazumi_has_audio ? "w-[252px] sm:w-[292px]" : (sazumi_is_vo ? "w-[224px] sm:w-[244px]" : (sazumi_has_img ? "w-fit max-w-[260px] sm:max-w-[320px]" : "max-w-[85%] sm:max-w-[70%] lg:max-w-[55%]"))} ios-liquid-bubble ${sazumi_is_self ? "ios-liquid-bubble-self rounded-br-md" : "rounded-bl-md"} px-3.5 py-2.5 cursor-pointer`;

  if (sazumi_msg.sazumi_reply) {
    const sazumi_q = document.createElement("div");
    sazumi_q.className = `${sazumi_img_only ? "mb-1.5" : "mb-2"} ios-liquid-reply ${sazumi_is_self ? "ios-liquid-reply-self" : ""}`;
    const sazumi_q_head = document.createElement("div");
    sazumi_q_head.className = "flex items-center gap-1 text-[10px] font-semibold text-violet-300";
    sazumi_q_head.innerHTML = `<i class="ph-bold ph-arrow-bend-up-left"></i><span class="truncate"></span>`;
    sazumi_q_head.querySelector("span").textContent = sazumi_msg.sazumi_reply.sazumi_author || "Reply";
    const sazumi_q_body = document.createElement("p");
    sazumi_q_body.className = "mt-0.5 text-[11.5px] text-zinc-300/90 truncate";
    sazumi_q_body.textContent = sazumi_msg.sazumi_reply.sazumi_text;
    sazumi_q.appendChild(sazumi_q_head);
    sazumi_q.appendChild(sazumi_q_body);
    sazumi_bubble.appendChild(sazumi_q);
  }

  if (sazumi_is_vo) {
    const sazumi_can_open = !sazumi_is_self && !sazumi_vo_done && sazumi_vo_available;
    const sazumi_is_expired = !sazumi_is_self && !sazumi_can_open;
    const sazumi_vo_card = document.createElement("div");
    sazumi_vo_card.dataset.voId = sazumi_msg.sazumi_id;
    sazumi_vo_card.dataset.voOpened = String(sazumi_vo_done || sazumi_is_expired);
    sazumi_vo_card.className = `flex items-center gap-2.5 ${(sazumi_vo_done || sazumi_is_expired) ? "opacity-60" : (sazumi_can_open ? "cursor-pointer" : "")}`;

    const sazumi_vo_badge = document.createElement("div");
    sazumi_vo_badge.className = "w-9 h-9 rounded-full ios-liquid-pill flex items-center justify-center shrink-0";
    const sazumi_vo_i = document.createElement("i");
    sazumi_vo_i.dataset.voIcon = "1";
    sazumi_vo_i.className = (sazumi_vo_done || sazumi_is_expired)
      ? "ph-bold ph-circle-dashed text-lg text-zinc-400"
      : "ph-fill ph-number-circle-one text-lg text-violet-300";
    sazumi_vo_badge.appendChild(sazumi_vo_i);

    const sazumi_vo_meta = document.createElement("div");
    sazumi_vo_meta.className = "min-w-0 flex-1";
    const sazumi_vo_title = document.createElement("p");
    sazumi_vo_title.dataset.voLabel = "1";
    sazumi_vo_title.className = "text-xs font-bold text-white";
    sazumi_vo_title.textContent = (sazumi_vo_done || sazumi_is_expired) ? "Opened" : "Photo";
    const sazumi_vo_sub = document.createElement("p");
    sazumi_vo_sub.dataset.voSub = "1";
    sazumi_vo_sub.className = "text-[11px] text-zinc-400 truncate";
    sazumi_vo_sub.textContent = (sazumi_vo_done || sazumi_is_expired)
      ? "Photo vanished"
      : (sazumi_is_self ? "View once sent" : "Tap to view once");
    sazumi_vo_meta.appendChild(sazumi_vo_title);
    sazumi_vo_meta.appendChild(sazumi_vo_sub);

    sazumi_vo_card.appendChild(sazumi_vo_badge);
    sazumi_vo_card.appendChild(sazumi_vo_meta);

    if (sazumi_can_open) {
      sazumi_vo_card.onclick = (sazumi_ev) => {
        sazumi_ev.stopPropagation();
        if (sazumi_vo_card.dataset.voOpened === "true") return;
        sazumi_open_vo_viewer(sazumi_msg.sazumi_id);
      };
    }

    sazumi_bubble.appendChild(sazumi_vo_card);
  }

  let sazumi_img_frame = null;
  if (sazumi_has_img) {
    sazumi_img_frame = document.createElement("div");
    sazumi_img_frame.className = `relative overflow-hidden rounded-[17px] ${sazumi_img_only ? "" : "mb-2"}`;
    const sazumi_img = document.createElement("img");
    sazumi_img.src = sazumi_msg.sazumi_image;
    sazumi_img.className = "block w-full max-h-[280px] object-cover cursor-pointer";
    sazumi_img.onclick = (sazumi_ev) => {
      sazumi_ev.stopPropagation();
      sazumi_el.sazumi_lightbox_img.src = sazumi_msg.sazumi_image;
      sazumi_el.sazumi_lightbox.classList.remove("hidden");
    };
    sazumi_img_frame.appendChild(sazumi_img);
    sazumi_bubble.appendChild(sazumi_img_frame);
  }

  if (sazumi_has_audio) {
    const sazumi_audio_obj = new Audio(sazumi_msg.sazumi_audio.sazumi_data);
    const sazumi_total_dur = sazumi_msg.sazumi_audio.sazumi_dur || 1;
    const sazumi_peaks = Array.isArray(sazumi_msg.sazumi_audio.sazumi_peaks) && sazumi_msg.sazumi_audio.sazumi_peaks.length
      ? sazumi_msg.sazumi_audio.sazumi_peaks
      : Array.from({ length: 28 }, () => 30);
    const sazumi_rates = [1, 1.5, 2];
    let sazumi_rate_idx = 0;
    let sazumi_play_raf = null;
    let sazumi_play_analyser = null;
    let sazumi_play_freq = null;
    let sazumi_play_time = null;
    let sazumi_play_bound = false;

    const sazumi_player = document.createElement("div");
    sazumi_player.className = "flex items-center gap-2.5";

    const sazumi_play_btn = document.createElement("button");
    sazumi_play_btn.type = "button";
    sazumi_play_btn.className = `w-9 h-9 rounded-full ${sazumi_is_self ? "bg-white/20 hover:bg-white/30" : "ios-liquid-primary"} flex items-center justify-center text-white shrink-0 transition-transform active:scale-95`;
    sazumi_play_btn.innerHTML = `<i class="ph-fill ph-play text-sm ml-0.5"></i>`;

    const sazumi_mid = document.createElement("div");
    sazumi_mid.className = "flex-1 min-w-0";

    const sazumi_wave = document.createElement("div");
    sazumi_wave.className = "h-8 flex items-center gap-[2px] cursor-pointer";

    const sazumi_base_heights = sazumi_peaks.map((sazumi_pk) => Math.max(4, Math.round((sazumi_pk / 100) * 26)));

    const sazumi_bar_els = sazumi_base_heights.map((sazumi_h) => {
      const sazumi_bar = document.createElement("span");
      sazumi_bar.className = "sazumi-voice-bar";
      sazumi_bar.style.height = `${sazumi_h}px`;
      sazumi_wave.appendChild(sazumi_bar);
      return sazumi_bar;
    });

    const sazumi_sub = document.createElement("div");
    sazumi_sub.className = "mt-1 flex items-center justify-between text-[10px] text-zinc-300/80";

    const sazumi_dur_el = document.createElement("span");
    sazumi_dur_el.className = "sazumi-mono";
    sazumi_dur_el.textContent = sazumi_format_dur(sazumi_total_dur);

    const sazumi_speed_btn = document.createElement("button");
    sazumi_speed_btn.type = "button";
    sazumi_speed_btn.className = "px-1.5 py-0.5 rounded-full bg-white/10 text-[9px] font-semibold text-zinc-200 hover:bg-white/20";
    sazumi_speed_btn.textContent = "1x";
    sazumi_speed_btn.onclick = (sazumi_ev) => {
      sazumi_ev.stopPropagation();
      sazumi_rate_idx = (sazumi_rate_idx + 1) % sazumi_rates.length;
      sazumi_audio_obj.playbackRate = sazumi_rates[sazumi_rate_idx];
      sazumi_speed_btn.textContent = `${sazumi_rates[sazumi_rate_idx]}x`;
    };

    const sazumi_restore_heights = () => {
      sazumi_bar_els.forEach((sazumi_b, sazumi_idx) => {
        sazumi_b.style.height = `${sazumi_base_heights[sazumi_idx]}px`;
        sazumi_b.classList.remove("sazumi-voice-bar-head");
      });
    };

    const sazumi_paint = (sazumi_ratio) => {
      const sazumi_lit = Math.round(sazumi_ratio * sazumi_bar_els.length);
      sazumi_bar_els.forEach((sazumi_b, sazumi_idx) => {
        sazumi_b.classList.toggle("sazumi-voice-bar-on", sazumi_idx < sazumi_lit);
        sazumi_b.classList.toggle("sazumi-voice-bar-head", sazumi_idx === sazumi_lit && sazumi_ratio > 0 && sazumi_ratio < 1);
      });
    };

    const sazumi_stop_play_loop = () => {
      if (sazumi_play_raf) {
        cancelAnimationFrame(sazumi_play_raf);
        sazumi_play_raf = null;
      }
      sazumi_restore_heights();
    };

    const sazumi_bind_analyser = () => {
      if (sazumi_play_bound) {
        if (sazumi_state.sazumi_audio_ctx && sazumi_state.sazumi_audio_ctx.state === "suspended") {
          sazumi_state.sazumi_audio_ctx.resume().catch(() => {});
        }
        return;
      }
      try {
        if (!sazumi_state.sazumi_audio_ctx) {
          const sazumi_ac = window.AudioContext || window.webkitAudioContext;
          sazumi_state.sazumi_audio_ctx = new sazumi_ac();
        }
        const sazumi_ctx = sazumi_state.sazumi_audio_ctx;
        if (sazumi_ctx.state === "suspended") sazumi_ctx.resume().catch(() => {});
        const sazumi_src = sazumi_ctx.createMediaElementSource(sazumi_audio_obj);
        sazumi_play_analyser = sazumi_ctx.createAnalyser();
        sazumi_play_analyser.fftSize = 128;
        sazumi_play_analyser.smoothingTimeConstant = 0.72;
        sazumi_src.connect(sazumi_play_analyser);
        sazumi_play_analyser.connect(sazumi_ctx.destination);
        sazumi_play_freq = new Uint8Array(sazumi_play_analyser.frequencyBinCount);
        sazumi_play_time = new Uint8Array(sazumi_play_analyser.fftSize);
        sazumi_play_bound = true;
      } catch {}
    };

    const sazumi_run_play_loop = () => {
      if (sazumi_audio_obj.paused || sazumi_audio_obj.ended) {
        sazumi_stop_play_loop();
        return;
      }
      const sazumi_d = isFinite(sazumi_audio_obj.duration) && sazumi_audio_obj.duration > 0 ? sazumi_audio_obj.duration : sazumi_total_dur;
      const sazumi_ratio = Math.max(0, Math.min(1, sazumi_audio_obj.currentTime / sazumi_d));
      sazumi_paint(sazumi_ratio);
      sazumi_dur_el.textContent = sazumi_format_dur(sazumi_audio_obj.currentTime);

      if (sazumi_play_analyser && sazumi_play_freq && sazumi_play_time) {
        sazumi_play_analyser.getByteFrequencyData(sazumi_play_freq);
        sazumi_play_analyser.getByteTimeDomainData(sazumi_play_time);
        let sazumi_sq = 0;
        for (let sazumi_i = 0; sazumi_i < sazumi_play_time.length; sazumi_i++) {
          const sazumi_n = (sazumi_play_time[sazumi_i] - 128) / 128;
          sazumi_sq += sazumi_n * sazumi_n;
        }
        const sazumi_energy = Math.min(1, Math.sqrt(sazumi_sq / sazumi_play_time.length) * 3.4);
        const sazumi_head = sazumi_ratio * sazumi_bar_els.length;

        for (let sazumi_i = 0; sazumi_i < sazumi_bar_els.length; sazumi_i++) {
          const sazumi_spec = (sazumi_play_freq[sazumi_i % Math.min(20, sazumi_play_freq.length)] || 0) / 255;
          const sazumi_dist = Math.abs(sazumi_i - sazumi_head);
          const sazumi_focus = sazumi_dist < 5 ? 1 - sazumi_dist / 5 : 0.25;
          const sazumi_live_h = Math.round(4 + (sazumi_spec * 0.65 + sazumi_energy * 0.55) * 24 * (0.45 + sazumi_focus * 0.65));
          const sazumi_blend = Math.round(sazumi_base_heights[sazumi_i] * 0.35 + sazumi_live_h * 0.65);
          sazumi_bar_els[sazumi_i].style.height = `${Math.max(4, Math.min(28, sazumi_blend))}px`;
        }
      }

      sazumi_play_raf = requestAnimationFrame(sazumi_run_play_loop);
    };

    const sazumi_reset_ui = () => {
      sazumi_stop_play_loop();
      sazumi_play_btn.innerHTML = `<i class="ph-fill ph-play text-sm ml-0.5"></i>`;
      sazumi_dur_el.textContent = sazumi_format_dur(sazumi_total_dur);
      sazumi_paint(0);
    };

    sazumi_audio_obj.onended = () => {
      sazumi_reset_ui();
      if (!sazumi_is_self && sazumi_state.sazumi_activity_kind === "listening") {
        sazumi_emit_activity("idle");
      }
      if (sazumi_state.sazumi_playing_audio === sazumi_audio_obj) {
        sazumi_state.sazumi_playing_audio = null;
        sazumi_state.sazumi_playing_reset = null;
      }
    };

    sazumi_wave.onclick = (sazumi_ev) => {
      sazumi_ev.stopPropagation();
      const sazumi_rect = sazumi_wave.getBoundingClientRect();
      const sazumi_pct = Math.max(0, Math.min(1, (sazumi_ev.clientX - sazumi_rect.left) / sazumi_rect.width));
      const sazumi_d = isFinite(sazumi_audio_obj.duration) && sazumi_audio_obj.duration > 0 ? sazumi_audio_obj.duration : sazumi_total_dur;
      sazumi_audio_obj.currentTime = sazumi_pct * sazumi_d;
      sazumi_dur_el.textContent = sazumi_format_dur(sazumi_audio_obj.currentTime);
      sazumi_paint(sazumi_pct);
    };

    sazumi_play_btn.onclick = (sazumi_ev) => {
      sazumi_ev.stopPropagation();
      if (!sazumi_audio_obj.paused) {
        sazumi_audio_obj.pause();
        sazumi_stop_play_loop();
        sazumi_play_btn.innerHTML = `<i class="ph-fill ph-play text-sm ml-0.5"></i>`;
        if (!sazumi_is_self && sazumi_state.sazumi_activity_kind === "listening") {
          sazumi_emit_activity("idle");
        }
        return;
      }
      if (sazumi_state.sazumi_playing_audio && sazumi_state.sazumi_playing_audio !== sazumi_audio_obj) {
        sazumi_stop_active_audio();
      }
      sazumi_bind_analyser();
      sazumi_audio_obj.playbackRate = sazumi_rates[sazumi_rate_idx];
      sazumi_audio_obj.play().then(() => {
        sazumi_play_btn.innerHTML = `<i class="ph-fill ph-pause text-sm"></i>`;
        if (!sazumi_is_self) sazumi_emit_activity("listening");
        sazumi_run_play_loop();
      }).catch(() => {});
      sazumi_state.sazumi_playing_audio = sazumi_audio_obj;
      sazumi_state.sazumi_playing_reset = () => {
        sazumi_stop_play_loop();
        sazumi_play_btn.innerHTML = `<i class="ph-fill ph-play text-sm ml-0.5"></i>`;
        if (!sazumi_is_self && sazumi_state.sazumi_activity_kind === "listening") {
          sazumi_emit_activity("idle");
        }
      };
    };

    sazumi_sub.appendChild(sazumi_dur_el);
    sazumi_sub.appendChild(sazumi_speed_btn);
    sazumi_mid.appendChild(sazumi_wave);
    sazumi_mid.appendChild(sazumi_sub);
    sazumi_player.appendChild(sazumi_play_btn);
    sazumi_player.appendChild(sazumi_mid);
    sazumi_bubble.appendChild(sazumi_player);
  }

  if (sazumi_msg.sazumi_text) {
    const sazumi_p = document.createElement("p");
    sazumi_p.className = "text-[13.5px] sm:text-sm text-zinc-100 whitespace-pre-wrap break-words leading-relaxed";
    sazumi_p.textContent = sazumi_msg.sazumi_text;
    sazumi_bubble.appendChild(sazumi_p);
  }

  const sazumi_meta = document.createElement("div");
  sazumi_meta.className = sazumi_img_only
    ? "absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md flex items-center gap-1.5 text-[10px] text-white/90"
    : "mt-1.5 flex items-center justify-end gap-2 text-[10px] text-zinc-400";

  if (sazumi_rem > 0) {
    const sazumi_burn = document.createElement("span");
    sazumi_burn.className = "inline-flex items-center gap-0.5 text-amber-300 font-semibold";
    sazumi_burn.innerHTML = `<i class="ph-fill ph-fire"></i><span></span>`;
    sazumi_meta.appendChild(sazumi_burn);
    sazumi_schedule_burn(sazumi_row, sazumi_burn.querySelector("span"), sazumi_rem, sazumi_msg.sazumi_id);
  }

  const sazumi_time = document.createElement("span");
  sazumi_time.textContent = sazumi_time_str;
  sazumi_meta.appendChild(sazumi_time);

  if (sazumi_is_self) {
    const sazumi_tick = document.createElement("i");
    sazumi_tick.dataset.tickId = sazumi_msg.sazumi_id;
    sazumi_tick.className = sazumi_msg.sazumi_seen
      ? "ph-bold ph-checks text-[12px] text-sky-300 transition-colors"
      : "ph-bold ph-check text-[12px] text-zinc-400/80 transition-colors";
    sazumi_meta.appendChild(sazumi_tick);
  }

  if (sazumi_img_only && sazumi_img_frame) {
    sazumi_img_frame.appendChild(sazumi_meta);
  } else {
    sazumi_bubble.appendChild(sazumi_meta);
  }

  const sazumi_footer = document.createElement("div");
  sazumi_footer.className = `mt-1 flex items-center gap-1.5 ${sazumi_is_self ? "justify-end" : "justify-start"}`;

  const sazumi_react_pill = document.createElement("span");
  sazumi_react_pill.dataset.reactSlot = sazumi_msg.sazumi_id;
  sazumi_react_pill.className = `${sazumi_msg.sazumi_react ? "" : "hidden "}ios-liquid-pill px-2 py-0.5 text-xs`;
  if (sazumi_msg.sazumi_react) sazumi_react_pill.textContent = sazumi_msg.sazumi_react;
  sazumi_footer.appendChild(sazumi_react_pill);

  const sazumi_actions = document.createElement("div");
  sazumi_actions.className = "hidden items-center gap-1";

  ["❤️", "😂", "🔥"].forEach((sazumi_em) => {
    const sazumi_rb = document.createElement("button");
    sazumi_rb.type = "button";
    sazumi_rb.className = "ios-liquid-pill px-2 py-0.5 text-[11px]";
    sazumi_rb.textContent = sazumi_em;
    sazumi_rb.onclick = (sazumi_ev) => {
      sazumi_ev.stopPropagation();
      sazumi_apply_reaction(sazumi_msg.sazumi_id, sazumi_em, true);
      sazumi_socket.emit("sazumi_reaction", {
        sazumi_id: sazumi_msg.sazumi_id,
        sazumi_emoji: sazumi_em
      });
      sazumi_hide_active_actions();
    };
    sazumi_actions.appendChild(sazumi_rb);
  });

  const sazumi_reply_btn = document.createElement("button");
  sazumi_reply_btn.type = "button";
  sazumi_reply_btn.className = "ios-liquid-pill px-2.5 py-0.5 text-[11px] text-zinc-200 flex items-center gap-1";
  sazumi_reply_btn.innerHTML = `<i class="ph-bold ph-arrow-bend-up-left"></i><span>Reply</span>`;
  sazumi_reply_btn.onclick = (sazumi_ev) => {
    sazumi_ev.stopPropagation();
    const sazumi_author = sazumi_is_self ? sazumi_state.sazumi_alias : (sazumi_state.sazumi_peer_alias || "Peer");
    const sazumi_fallback_preview = sazumi_has_audio
      ? `Voice message (${sazumi_format_dur(sazumi_msg.sazumi_audio.sazumi_dur)})`
      : (sazumi_is_vo ? "View once photo" : "Encrypted image");
    sazumi_set_reply(sazumi_msg.sazumi_id, sazumi_msg.sazumi_text || sazumi_fallback_preview, sazumi_author);
    sazumi_hide_active_actions();
  };
  sazumi_actions.appendChild(sazumi_reply_btn);

  if (sazumi_is_self) {
    const sazumi_del_btn = document.createElement("button");
    sazumi_del_btn.type = "button";
    sazumi_del_btn.className = "ios-liquid-danger px-2.5 py-0.5 text-[11px] text-rose-200 flex items-center gap-1";
    sazumi_del_btn.innerHTML = `<i class="ph-bold ph-trash"></i><span>Delete</span>`;
    sazumi_del_btn.onclick = (sazumi_ev) => {
      sazumi_ev.stopPropagation();
      sazumi_hide_active_actions();
      sazumi_open_delete_confirm(sazumi_msg.sazumi_id);
    };
    sazumi_actions.appendChild(sazumi_del_btn);
  }

  sazumi_bubble.onclick = (sazumi_ev) => {
    sazumi_ev.stopPropagation();
    const sazumi_was_open = !sazumi_actions.classList.contains("hidden");
    sazumi_hide_active_actions();
    if (!sazumi_was_open) {
      sazumi_actions.classList.remove("hidden");
      sazumi_actions.classList.add("flex");
      sazumi_state.sazumi_active_actions = sazumi_actions;
    }
  };

  if (sazumi_img_only && sazumi_img_frame) {
    const sazumi_img_more = document.createElement("button");
    sazumi_img_more.type = "button";
    sazumi_img_more.className = "absolute top-2 right-2 w-7 h-7 rounded-full bg-black/55 backdrop-blur-md text-white/90 flex items-center justify-center";
    sazumi_img_more.innerHTML = `<i class="ph-bold ph-dots-three text-sm"></i>`;
    sazumi_img_more.onclick = sazumi_bubble.onclick;
    sazumi_img_frame.appendChild(sazumi_img_more);
  }

  sazumi_footer.appendChild(sazumi_actions);
  sazumi_row.appendChild(sazumi_bubble);
  sazumi_row.appendChild(sazumi_footer);
  sazumi_el.sazumi_messages.appendChild(sazumi_row);
  sazumi_scroll_bottom();
};

const sazumi_reset_skip_btn = () => {
  sazumi_state.sazumi_skip_armed = false;
  clearTimeout(sazumi_state.sazumi_skip_timer);
  sazumi_el.sazumi_skip_label.textContent = "Skip";
};

const sazumi_set_composer_active = (sazumi_enabled) => {
  sazumi_el.sazumi_composer_wrap.classList.toggle("sazumi-disabled", !sazumi_enabled);
};

const sazumi_show_chat_view = () => {
  window.scrollTo(0, 0);
  document.documentElement.classList.add("sazumi-chat-open");
  sazumi_el.sazumi_landing.classList.add("hidden");
  sazumi_el.sazumi_chat_view.classList.remove("hidden");
  requestAnimationFrame(() => sazumi_el.sazumi_chat_view.classList.add("ambient-active"));
};

const sazumi_apply_peer_header = () => {
  sazumi_el.sazumi_peer_alias.textContent = sazumi_state.sazumi_peer_alias || "Anonymous";
  sazumi_el.sazumi_peer_avatar_icon.className = `ph-fill ${sazumi_state.sazumi_peer_avatar} text-lg`;
  sazumi_el.sazumi_status_spin.classList.add("hidden");
  sazumi_el.sazumi_status_icon.className = "ph-fill ph-seal-check text-xs text-emerald-400 shrink-0";
  sazumi_el.sazumi_status_text.classList.remove("hidden");
  sazumi_el.sazumi_status_text.textContent = `E2EE • ${sazumi_state.sazumi_fingerprint.slice(0, 9)}`;

  if (sazumi_state.sazumi_shared_tag) {
    sazumi_el.sazumi_shared_tag_badge.textContent = `#${sazumi_state.sazumi_shared_tag}`;
    sazumi_el.sazumi_shared_tag_badge.classList.remove("hidden");
  } else {
    sazumi_el.sazumi_shared_tag_badge.classList.add("hidden");
  }
};

const sazumi_mark_ended = (sazumi_reason_text) => {
  sazumi_state.sazumi_connected = false;
  sazumi_state.sazumi_searching = false;
  sazumi_state.sazumi_mode = "ended";
  sazumi_state.sazumi_shared_key = null;
  sazumi_state.sazumi_shared_jwk = null;
  sazumi_close_overlays();
  sazumi_close_delete_confirm();
  sazumi_close_vo_viewer();
  sazumi_vo_vault.sazumi_wipe_all();
  sazumi_drm_tokens_vault.clear();
  sazumi_stop_recording(true);
  sazumi_stop_active_audio();
  sazumi_reset_skip_btn();
  sazumi_set_composer_active(false);
  sazumi_el.sazumi_search_overlay.classList.add("hidden");
  sazumi_el.sazumi_typing_bar.classList.add("hidden");
  sazumi_el.sazumi_status_spin.classList.add("hidden");
  sazumi_el.sazumi_status_icon.className = "ph-fill ph-x-circle text-xs text-rose-400 shrink-0";
  sazumi_el.sazumi_status_text.classList.remove("hidden");
  sazumi_el.sazumi_status_text.textContent = "Disconnected";
  sazumi_el.sazumi_ended_text.textContent = sazumi_reason_text;
  sazumi_el.sazumi_ended_bar.classList.remove("hidden");
  sazumi_save_session();
};

const sazumi_start_search = async (sazumi_any = false) => {
  sazumi_state.sazumi_in_chat = true;
  sazumi_state.sazumi_mode = "searching";
  sazumi_state.sazumi_connected = false;
  sazumi_state.sazumi_searching = true;
  sazumi_state.sazumi_shared_key = null;
  sazumi_state.sazumi_shared_jwk = null;
  sazumi_state.sazumi_shared_tag = null;
  sazumi_state.sazumi_peer_alias = "";
  sazumi_state.sazumi_fingerprint = "----";
  sazumi_state.sazumi_history = [];
  sazumi_state.sazumi_unread_ids = [];
  sazumi_state.sazumi_activity_kind = "idle";
  sazumi_state.sazumi_picking_media = false;
  sazumi_close_overlays();
  sazumi_close_delete_confirm();
  sazumi_close_vo_viewer();
  sazumi_vo_vault.sazumi_wipe_all();
  sazumi_drm_tokens_vault.clear();
  sazumi_stop_recording(true);
  sazumi_stop_active_audio();
  sazumi_hide_active_actions();
  sazumi_reset_skip_btn();
  sazumi_clear_reply();
  sazumi_set_composer_active(false);
  sazumi_save_session();

  sazumi_show_chat_view();
  sazumi_el.sazumi_messages.innerHTML = "";
  sazumi_el.sazumi_ended_bar.classList.add("hidden");
  sazumi_el.sazumi_typing_bar.classList.add("hidden");
  sazumi_el.sazumi_search_overlay.classList.remove("hidden");
  sazumi_el.sazumi_shared_tag_badge.classList.add("hidden");

  sazumi_el.sazumi_peer_alias.textContent = "Searching...";
  sazumi_el.sazumi_peer_avatar_icon.className = "ph-fill ph-user-circle text-lg";
  sazumi_el.sazumi_status_spin.classList.remove("hidden");
  sazumi_el.sazumi_status_icon.classList.add("hidden");
  sazumi_el.sazumi_status_text.classList.add("hidden");
  sazumi_el.sazumi_status_text.textContent = "";

  await sazumi_gen_keys();

  sazumi_el.sazumi_search_sub.textContent = sazumi_state.sazumi_tags.length && !sazumi_any
    ? `Looking for: ${sazumi_state.sazumi_tags.map((sazumi_t) => `#${sazumi_t}`).join(" ")}`
    : "Connecting to encrypted relay...";

  sazumi_el.sazumi_any_btn.classList.toggle("hidden", sazumi_state.sazumi_tags.length === 0 || sazumi_any);

  sazumi_socket.emit("sazumi_join_queue", {
    sazumi_cid: sazumi_state.sazumi_cid,
    sazumi_alias: sazumi_state.sazumi_alias,
    sazumi_avatar: sazumi_state.sazumi_avatar,
    sazumi_pub: sazumi_state.sazumi_pub_jwk,
    sazumi_tags: sazumi_any ? [] : sazumi_state.sazumi_tags,
    sazumi_any
  });
};

const sazumi_exit_home = () => {
  sazumi_socket.emit("sazumi_leave_chat");
  sazumi_state.sazumi_connected = false;
  sazumi_state.sazumi_searching = false;
  sazumi_state.sazumi_shared_key = null;
  sazumi_clear_session();
  sazumi_close_overlays();
  sazumi_close_delete_confirm();
  sazumi_close_vo_viewer();
  sazumi_vo_vault.sazumi_wipe_all();
  sazumi_drm_tokens_vault.clear();
  sazumi_stop_recording(true);
  sazumi_stop_active_audio();
  sazumi_el.sazumi_chat_view.classList.remove("ambient-active");
  sazumi_el.sazumi_chat_view.classList.add("hidden");
  sazumi_el.sazumi_landing.classList.remove("hidden");
};

const sazumi_send_payload = async (sazumi_text = "", sazumi_image = null, sazumi_audio = null, sazumi_view_once = false) => {
  if (!sazumi_state.sazumi_connected) return;
  const sazumi_trimmed = sazumi_text.trim();
  if (!sazumi_trimmed && !sazumi_image && !sazumi_audio) return;

  let sazumi_drm_token = null;
  let sazumi_img_for_wire = sazumi_image;
  if (sazumi_view_once && sazumi_image && sazumi_state.sazumi_drm_cfg.sazumi_drm_ready) {
    try {
      const sazumi_res = await fetch("/api/sazumi-drm/pack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sazumi_image })
      });
      const sazumi_json = await sazumi_res.json();
      if (sazumi_json && sazumi_json.sazumi_ok && sazumi_json.sazumi_token) {
        sazumi_drm_token = sazumi_json.sazumi_token;
        sazumi_img_for_wire = null;
      }
    } catch {}
  }

  const sazumi_msg = {
    sazumi_id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    sazumi_text: sazumi_trimmed,
    sazumi_image: sazumi_img_for_wire,
    sazumi_drm_token,
    sazumi_view_once: Boolean(sazumi_view_once && sazumi_image),
    sazumi_audio,
    sazumi_ttl: sazumi_ttl_steps[sazumi_state.sazumi_ttl_idx],
    sazumi_reply: sazumi_state.sazumi_reply
  };

  sazumi_render_message({ ...sazumi_msg, sazumi_image: sazumi_msg.sazumi_view_once ? null : sazumi_image, sazumi_drm_token: null }, true, true);
  sazumi_clear_reply();
  sazumi_el.sazumi_msg_input.value = "";
  sazumi_el.sazumi_msg_input.style.height = "auto";
  sazumi_sync_send_btn();
  sazumi_emit_activity("idle");

  const sazumi_packet = await sazumi_encrypt(sazumi_msg);
  sazumi_socket.emit("sazumi_cipher_msg", sazumi_packet);
};

const sazumi_compress_image = (sazumi_file) => new Promise((sazumi_resolve, sazumi_reject) => {
  const sazumi_reader = new FileReader();
  sazumi_reader.onload = (sazumi_ev) => {
    const sazumi_img = new Image();
    sazumi_img.onload = () => {
      const sazumi_max = 960;
      let sazumi_w = sazumi_img.width;
      let sazumi_h = sazumi_img.height;
      if (sazumi_w > sazumi_max || sazumi_h > sazumi_max) {
        const sazumi_ratio = Math.min(sazumi_max / sazumi_w, sazumi_max / sazumi_h);
        sazumi_w = Math.round(sazumi_w * sazumi_ratio);
        sazumi_h = Math.round(sazumi_h * sazumi_ratio);
      }
      const sazumi_canvas = document.createElement("canvas");
      sazumi_canvas.width = sazumi_w;
      sazumi_canvas.height = sazumi_h;
      sazumi_canvas.getContext("2d").drawImage(sazumi_img, 0, 0, sazumi_w, sazumi_h);
      sazumi_resolve(sazumi_canvas.toDataURL("image/jpeg", 0.78));
    };
    sazumi_img.onerror = sazumi_reject;
    sazumi_img.src = sazumi_ev.target.result;
  };
  sazumi_reader.onerror = sazumi_reject;
  sazumi_reader.readAsDataURL(sazumi_file);
});

const sazumi_sync_controls_ui = () => {
  const sazumi_val = sazumi_ttl_steps[sazumi_state.sazumi_ttl_idx];
  const sazumi_txt = sazumi_val ? `${sazumi_val}s` : "Off";
  sazumi_el.sazumi_ttl_label.textContent = sazumi_txt;
  sazumi_el.sazumi_m_ttl_label.textContent = sazumi_txt;
  sazumi_el.sazumi_sound_icon.className = sazumi_state.sazumi_sound
    ? "ph-bold ph-speaker-high text-base"
    : "ph-bold ph-speaker-slash text-base text-zinc-500";
  sazumi_el.sazumi_m_sound_label.textContent = sazumi_state.sazumi_sound ? "On" : "Off";
  sazumi_el.sazumi_m_sound_label.className = sazumi_state.sazumi_sound
    ? "text-emerald-400 font-semibold"
    : "text-zinc-500 font-semibold";
};

const sazumi_cycle_ttl = () => {
  sazumi_state.sazumi_ttl_idx = (sazumi_state.sazumi_ttl_idx + 1) % sazumi_ttl_steps.length;
  const sazumi_val = sazumi_ttl_steps[sazumi_state.sazumi_ttl_idx];
  sazumi_sync_controls_ui();
  sazumi_save_session();
  sazumi_toast(sazumi_val ? `Auto-burn: ${sazumi_val}s` : "Auto-burn off", "ph-fire");
};

const sazumi_toggle_sound = () => {
  sazumi_state.sazumi_sound = !sazumi_state.sazumi_sound;
  sazumi_sync_controls_ui();
  sazumi_save_session();
};

const sazumi_toggle_blur = () => {
  sazumi_close_overlays();
  sazumi_state.sazumi_blur = !sazumi_state.sazumi_blur;
  sazumi_el.sazumi_blur_shield.classList.toggle("hidden", !sazumi_state.sazumi_blur);
  sazumi_el.sazumi_chat_body.classList.toggle("sazumi-privacy-blur", sazumi_state.sazumi_blur);
  if (!sazumi_state.sazumi_blur) sazumi_flush_seen();
};

const sazumi_open_verify = () => {
  if (!sazumi_state.sazumi_connected) return;
  sazumi_close_overlays();
  sazumi_el.sazumi_fingerprint_val.textContent = sazumi_state.sazumi_fingerprint;
  sazumi_el.sazumi_modal_self.textContent = sazumi_state.sazumi_alias;
  sazumi_el.sazumi_modal_peer.textContent = sazumi_state.sazumi_peer_alias;
  sazumi_el.sazumi_security_modal.classList.remove("hidden");
};

const sazumi_trigger_skip = () => {
  sazumi_close_overlays();
  if (!sazumi_state.sazumi_connected) {
    sazumi_start_search(false);
    return;
  }
  if (!sazumi_state.sazumi_skip_armed) {
    sazumi_state.sazumi_skip_armed = true;
    sazumi_el.sazumi_skip_label.textContent = "Sure?";
    sazumi_state.sazumi_skip_timer = setTimeout(sazumi_reset_skip_btn, 2600);
    return;
  }
  sazumi_start_search(false);
};

const sazumi_restore_session = async () => {
  let sazumi_saved = null;
  try {
    sazumi_saved = JSON.parse(sessionStorage.getItem(sazumi_storage_key) || "null");
  } catch {}

  if (!sazumi_saved || !sazumi_saved.sazumi_in_chat) {
    sazumi_socket.emit("sazumi_register", { sazumi_cid: sazumi_state.sazumi_cid });
    return;
  }

  sazumi_state.sazumi_in_chat = true;
  sazumi_state.sazumi_mode = sazumi_saved.sazumi_mode || "searching";
  sazumi_state.sazumi_alias = sazumi_saved.sazumi_alias || sazumi_state.sazumi_alias;
  sazumi_state.sazumi_avatar = sazumi_saved.sazumi_avatar || sazumi_state.sazumi_avatar;
  sazumi_state.sazumi_tags = Array.isArray(sazumi_saved.sazumi_tags) ? sazumi_saved.sazumi_tags : [];
  sazumi_state.sazumi_peer_alias = sazumi_saved.sazumi_peer_alias || "";
  sazumi_state.sazumi_peer_avatar = sazumi_saved.sazumi_peer_avatar || "ph-user-circle";
  sazumi_state.sazumi_shared_tag = sazumi_saved.sazumi_shared_tag || null;
  sazumi_state.sazumi_shared_jwk = sazumi_saved.sazumi_shared_jwk || null;
  sazumi_state.sazumi_fingerprint = sazumi_saved.sazumi_fingerprint || "----";
  sazumi_state.sazumi_ttl_idx = Number(sazumi_saved.sazumi_ttl_idx) || 0;
  sazumi_state.sazumi_sound = sazumi_saved.sazumi_sound !== false;
  sazumi_state.sazumi_history = Array.isArray(sazumi_saved.sazumi_history) ? sazumi_saved.sazumi_history : [];

  sazumi_el.sazumi_self_alias_display.textContent = sazumi_state.sazumi_alias;
  sazumi_el.sazumi_self_avatar_icon.className = `ph-fill ${sazumi_state.sazumi_avatar} text-xl`;
  sazumi_render_tags();
  sazumi_sync_controls_ui();
  sazumi_show_chat_view();

  if (sazumi_state.sazumi_mode === "searching") {
    sazumi_start_search(false);
    return;
  }

  sazumi_el.sazumi_search_overlay.classList.add("hidden");
  sazumi_el.sazumi_messages.innerHTML = "";
  sazumi_apply_peer_header();
  sazumi_add_system(`Connected with ${sazumi_state.sazumi_peer_alias} • E2EE Verified`);

  const sazumi_prev_msgs = [...sazumi_state.sazumi_history];
  sazumi_prev_msgs.forEach((sazumi_m) => {
    sazumi_render_message(sazumi_m, sazumi_m.sazumi_is_self, false);
  });

  if (sazumi_state.sazumi_mode === "connected") {
    await sazumi_import_shared_key(sazumi_state.sazumi_shared_jwk);
    sazumi_state.sazumi_connected = true;
    sazumi_set_composer_active(true);
    sazumi_socket.emit("sazumi_resume_session", { sazumi_cid: sazumi_state.sazumi_cid });
  } else {
    sazumi_mark_ended("Peer disconnected. Ephemeral keys destroyed.");
  }
};

sazumi_socket.on("connect", () => {
  if (sazumi_state.sazumi_in_chat && sazumi_state.sazumi_mode === "connected") {
    sazumi_socket.emit("sazumi_resume_session", { sazumi_cid: sazumi_state.sazumi_cid });
  } else {
    sazumi_socket.emit("sazumi_register", { sazumi_cid: sazumi_state.sazumi_cid });
  }
});

sazumi_socket.on("sazumi_resume_result", (sazumi_data) => {
  if (!sazumi_state.sazumi_in_chat || sazumi_state.sazumi_mode !== "connected") return;
  if (!sazumi_data.sazumi_alive) {
    sazumi_mark_ended("Peer disconnected. Ephemeral keys destroyed.");
  }
});

sazumi_socket.on("sazumi_stats", (sazumi_data) => {
  sazumi_el.sazumi_online_landing.textContent = sazumi_data.sazumi_online;
});

sazumi_socket.on("sazumi_matched", async (sazumi_data) => {
  sazumi_state.sazumi_searching = false;
  sazumi_state.sazumi_connected = true;
  sazumi_state.sazumi_mode = "connected";
  sazumi_state.sazumi_peer_alias = sazumi_data.sazumi_peer_alias;
  sazumi_state.sazumi_peer_avatar = sazumi_data.sazumi_peer_avatar || "ph-ghost";
  sazumi_state.sazumi_shared_tag = sazumi_data.sazumi_shared_tag || null;
  sazumi_state.sazumi_history = [];
  sazumi_state.sazumi_unread_ids = [];
  sazumi_state.sazumi_activity_kind = "idle";
  sazumi_state.sazumi_picking_media = false;

  await sazumi_derive_secret(sazumi_data.sazumi_peer_pub, sazumi_data.sazumi_room_token);

  sazumi_el.sazumi_search_overlay.classList.add("hidden");
  sazumi_el.sazumi_ended_bar.classList.add("hidden");
  sazumi_set_composer_active(true);
  sazumi_apply_peer_header();
  sazumi_save_session();

  sazumi_add_system(`Connected with ${sazumi_state.sazumi_peer_alias} • E2EE Verified`);
  sazumi_play_tone(780, 0.12);
  sazumi_el.sazumi_msg_input.focus();
});

sazumi_socket.on("sazumi_cipher_msg", async (sazumi_packet) => {
  if (!sazumi_state.sazumi_connected) return;
  try {
    const sazumi_msg = await sazumi_decrypt(sazumi_packet);
    sazumi_el.sazumi_typing_bar.classList.add("hidden");
    sazumi_render_message(sazumi_msg, false, true);
    sazumi_play_tone(520, 0.08);
    if (sazumi_can_read_now()) {
      sazumi_socket.emit("sazumi_seen", { sazumi_ids: [sazumi_msg.sazumi_id] });
    } else {
      sazumi_state.sazumi_unread_ids.push(sazumi_msg.sazumi_id);
    }
  } catch {
    sazumi_toast("Decryption failed", "ph-warning");
  }
});

sazumi_socket.on("sazumi_activity", (sazumi_data) => {
  if (!sazumi_state.sazumi_connected) return;
  sazumi_render_peer_activity(sazumi_data ? sazumi_data.sazumi_kind : "idle");
});

sazumi_socket.on("sazumi_seen", (sazumi_data) => {
  if (!sazumi_data || !Array.isArray(sazumi_data.sazumi_ids)) return;
  sazumi_mark_msgs_seen(sazumi_data.sazumi_ids);
});

sazumi_socket.on("sazumi_vo_opened", (sazumi_data) => {
  if (!sazumi_data || !sazumi_data.sazumi_id) return;
  sazumi_mark_vo_opened_ui(sazumi_data.sazumi_id);
});

sazumi_socket.on("sazumi_vo_alert", () => {
  if (!sazumi_state.sazumi_connected) return;
  sazumi_add_system(`${sazumi_state.sazumi_peer_alias || "Peer"} triggered capture shield on your photo`, "ph-warning");
  sazumi_play_tone(340, 0.14);
});

sazumi_socket.on("sazumi_reaction", (sazumi_data) => {
  if (!sazumi_data || !sazumi_data.sazumi_id) return;
  sazumi_apply_reaction(sazumi_data.sazumi_id, sazumi_data.sazumi_emoji, true);
});

sazumi_socket.on("sazumi_delete_msg", (sazumi_data) => {
  if (!sazumi_data || !sazumi_data.sazumi_id) return;
  sazumi_remove_message_dom(sazumi_data.sazumi_id);
});

sazumi_socket.on("sazumi_peer_left", (sazumi_data) => {
  sazumi_mark_ended(
    sazumi_data.sazumi_reason === "skipped"
      ? "Peer skipped. Ephemeral keys destroyed."
      : "Peer disconnected. Ephemeral keys destroyed."
  );
  sazumi_play_tone(320, 0.14);
});

sazumi_el.sazumi_reroll_btn.onclick = () => {
  sazumi_gen_identity();
  sazumi_toast(`Alias: ${sazumi_state.sazumi_alias}`, "ph-shuffle");
};

document.querySelectorAll(".sazumi-tag-btn").forEach((sazumi_btn) => {
  sazumi_btn.onclick = () => sazumi_toggle_tag(sazumi_btn.dataset.tag);
});

sazumi_el.sazumi_custom_tag.onkeydown = (sazumi_ev) => {
  if (sazumi_ev.key === "Enter") {
    sazumi_ev.preventDefault();
    sazumi_toggle_tag(sazumi_el.sazumi_custom_tag.value);
    sazumi_el.sazumi_custom_tag.value = "";
  }
};

document.querySelectorAll(".sazumi-faq-trigger").forEach((sazumi_btn) => {
  sazumi_btn.onclick = () => {
    const sazumi_item = sazumi_btn.closest(".sazumi-faq-item");
    const sazumi_open = sazumi_item.getAttribute("data-open") === "true";
    sazumi_item.setAttribute("data-open", String(!sazumi_open));
  };
});

sazumi_el.sazumi_start_btn.onclick = () => sazumi_start_search(false);
sazumi_el.sazumi_nav_start.onclick = () => sazumi_start_search(false);
sazumi_el.sazumi_exit_btn.onclick = sazumi_exit_home;
sazumi_el.sazumi_home_btn.onclick = sazumi_exit_home;
sazumi_el.sazumi_cancel_search_btn.onclick = sazumi_exit_home;
sazumi_el.sazumi_next_btn.onclick = () => sazumi_start_search(false);
sazumi_el.sazumi_skip_btn.onclick = sazumi_trigger_skip;

sazumi_el.sazumi_any_btn.onclick = () => {
  sazumi_el.sazumi_any_btn.classList.add("hidden");
  sazumi_el.sazumi_search_sub.textContent = "Matching with anyone online...";
  sazumi_socket.emit("sazumi_switch_any");
};

sazumi_el.sazumi_send_btn.onclick = () => sazumi_send_payload(sazumi_el.sazumi_msg_input.value);
sazumi_el.sazumi_voice_btn.onclick = sazumi_start_recording;
sazumi_el.sazumi_rec_cancel.onclick = () => sazumi_stop_recording(true);
sazumi_el.sazumi_rec_send.onclick = () => sazumi_stop_recording(false);

sazumi_el.sazumi_msg_input.oninput = () => {
  sazumi_el.sazumi_msg_input.style.height = "auto";
  sazumi_el.sazumi_msg_input.style.height = `${Math.min(sazumi_el.sazumi_msg_input.scrollHeight, 112)}px`;
  sazumi_sync_send_btn();
  const sazumi_has_val = sazumi_el.sazumi_msg_input.value.trim().length > 0;
  sazumi_emit_activity(sazumi_has_val ? "typing" : "idle");
  clearTimeout(sazumi_state.sazumi_typing_timer);
  if (sazumi_has_val) {
    sazumi_state.sazumi_typing_timer = setTimeout(() => {
      if (sazumi_state.sazumi_activity_kind === "typing") sazumi_emit_activity("idle");
    }, 1500);
  }
};

sazumi_el.sazumi_msg_input.onkeydown = (sazumi_ev) => {
  if (sazumi_ev.key === "Enter" && !sazumi_ev.shiftKey) {
    sazumi_ev.preventDefault();
    sazumi_send_payload(sazumi_el.sazumi_msg_input.value);
  }
};

sazumi_el.sazumi_reply_close.onclick = sazumi_clear_reply;

sazumi_el.sazumi_emoji_btn.onclick = (sazumi_ev) => {
  sazumi_ev.stopPropagation();
  sazumi_el.sazumi_mobile_menu.classList.add("hidden");
  sazumi_el.sazumi_emoji_tray.classList.toggle("hidden");
};

document.querySelectorAll(".sazumi-emoji-pick").forEach((sazumi_btn) => {
  sazumi_btn.onclick = () => {
    sazumi_el.sazumi_msg_input.value += sazumi_btn.textContent;
    sazumi_sync_send_btn();
    sazumi_el.sazumi_msg_input.focus();
  };
});

sazumi_el.sazumi_ice_inline_btn.onclick = () => {
  if (!sazumi_state.sazumi_connected) return;
  const sazumi_pick = sazumi_icebreakers[Math.floor(Math.random() * sazumi_icebreakers.length)];
  sazumi_el.sazumi_emoji_tray.classList.add("hidden");
  sazumi_send_payload(sazumi_pick);
};

sazumi_el.sazumi_img_btn.onclick = () => {
  if (!sazumi_state.sazumi_connected) return;
  sazumi_close_overlays();
  sazumi_state.sazumi_picking_media = true;
  sazumi_emit_activity("media");
  sazumi_el.sazumi_file_input.click();
};

const sazumi_close_img_modal = () => {
  sazumi_state.sazumi_pending_img = null;
  sazumi_el.sazumi_img_modal.classList.add("hidden");
  if (sazumi_state.sazumi_activity_kind === "media") sazumi_emit_activity("idle");
};

sazumi_el.sazumi_file_input.onchange = async (sazumi_ev) => {
  const sazumi_file = sazumi_ev.target.files[0];
  sazumi_ev.target.value = "";
  sazumi_state.sazumi_picking_media = false;
  if (!sazumi_file) {
    if (sazumi_state.sazumi_activity_kind === "media") sazumi_emit_activity("idle");
    return;
  }
  try {
    sazumi_state.sazumi_pending_img = await sazumi_compress_image(sazumi_file);
    sazumi_el.sazumi_img_modal.classList.remove("hidden");
  } catch {
    if (sazumi_state.sazumi_activity_kind === "media") sazumi_emit_activity("idle");
    sazumi_toast("Image failed", "ph-warning");
  }
};

sazumi_el.sazumi_img_cancel.onclick = sazumi_close_img_modal;

sazumi_el.sazumi_img_send_vo.onclick = async () => {
  const sazumi_img_data = sazumi_state.sazumi_pending_img;
  sazumi_close_img_modal();
  if (!sazumi_img_data) return;
  await sazumi_send_payload("", sazumi_img_data, null, true);
};

sazumi_el.sazumi_img_send_normal.onclick = async () => {
  const sazumi_img_data = sazumi_state.sazumi_pending_img;
  sazumi_close_img_modal();
  if (!sazumi_img_data) return;
  await sazumi_send_payload("", sazumi_img_data, null, false);
};

sazumi_el.sazumi_vo_close.onclick = sazumi_close_vo_viewer;

const sazumi_update_vo_point = (sazumi_ev) => {
  if (!sazumi_vo_canvas_ref) return;
  const sazumi_rect = sazumi_vo_canvas_ref.getBoundingClientRect();
  if (!sazumi_rect.width || !sazumi_rect.height) return;
  const sazumi_scale_x = sazumi_vo_canvas_ref.width / sazumi_rect.width;
  const sazumi_scale_y = sazumi_vo_canvas_ref.height / sazumi_rect.height;
  const sazumi_y_off = sazumi_ev.pointerType === "touch" ? -34 : 0;
  sazumi_vo_pt.sazumi_x = (sazumi_ev.clientX - sazumi_rect.left) * sazumi_scale_x;
  sazumi_vo_pt.sazumi_y = (sazumi_ev.clientY - sazumi_rect.top + sazumi_y_off) * sazumi_scale_y;
};

sazumi_el.sazumi_vo_shield.addEventListener("pointerdown", (sazumi_ev) => {
  if (!sazumi_state.sazumi_vo_open_id || sazumi_state.sazumi_vo_drm_mode || sazumi_is_native_secure()) return;
  sazumi_ev.preventDefault();
  sazumi_vo_pointers.add(sazumi_ev.pointerId);
  if (sazumi_vo_pointers.size > 1) {
    sazumi_blackout_vo_canvas();
    sazumi_emit_vo_alert();
    sazumi_close_vo_viewer();
    return;
  }
  sazumi_update_vo_point(sazumi_ev);
  sazumi_vo_peeking = true;
  sazumi_el.sazumi_vo_hint.style.opacity = "0";
});

sazumi_el.sazumi_vo_shield.addEventListener("pointermove", (sazumi_ev) => {
  if (!sazumi_vo_peeking || sazumi_vo_pointers.size !== 1) return;
  sazumi_ev.preventDefault();
  sazumi_update_vo_point(sazumi_ev);
});

["pointerup", "pointerleave"].forEach((sazumi_evt) => {
  sazumi_el.sazumi_vo_shield.addEventListener(sazumi_evt, (sazumi_ev) => {
    sazumi_vo_pointers.delete(sazumi_ev.pointerId);
    sazumi_blackout_vo_canvas();
  });
});

sazumi_el.sazumi_vo_shield.addEventListener("pointercancel", (sazumi_ev) => {
  sazumi_vo_pointers.delete(sazumi_ev.pointerId);
  sazumi_blackout_vo_canvas();
  if (sazumi_state.sazumi_vo_open_id) {
    sazumi_emit_vo_alert();
    sazumi_close_vo_viewer();
  }
});

sazumi_el.sazumi_vo_shield.addEventListener("touchstart", (sazumi_ev) => {
  if (sazumi_ev.touches && sazumi_ev.touches.length > 1 && sazumi_state.sazumi_vo_open_id) {
    sazumi_blackout_vo_canvas();
    sazumi_emit_vo_alert();
    sazumi_close_vo_viewer();
  }
}, { passive: true });

["contextmenu", "dragstart", "selectstart", "copy", "cut"].forEach((sazumi_evt) => {
  sazumi_el.sazumi_vo_viewer.addEventListener(sazumi_evt, (sazumi_ev) => {
    sazumi_ev.preventDefault();
    sazumi_ev.stopPropagation();
  });
});

sazumi_el.sazumi_file_input.addEventListener("cancel", () => {
  sazumi_state.sazumi_picking_media = false;
  if (sazumi_state.sazumi_activity_kind === "media") sazumi_emit_activity("idle");
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    sazumi_flush_seen();
  } else if (sazumi_state.sazumi_vo_open_id) {
    sazumi_blackout_vo_canvas();
    sazumi_emit_vo_alert();
    sazumi_close_vo_viewer();
  }
});

window.addEventListener("blur", () => {
  if (sazumi_state.sazumi_vo_open_id) {
    sazumi_blackout_vo_canvas();
    sazumi_emit_vo_alert();
    sazumi_close_vo_viewer();
  }
});

window.addEventListener("focus", () => {
  sazumi_flush_seen();
  if (sazumi_state.sazumi_picking_media) {
    setTimeout(() => {
      if (sazumi_state.sazumi_picking_media) {
        sazumi_state.sazumi_picking_media = false;
        if (sazumi_state.sazumi_activity_kind === "media") sazumi_emit_activity("idle");
      }
    }, 350);
  }
});

document.addEventListener("pointerdown", () => {
  if (sazumi_state.sazumi_unread_ids.length) sazumi_flush_seen();
});

sazumi_el.sazumi_menu_btn.onclick = (sazumi_ev) => {
  sazumi_ev.stopPropagation();
  sazumi_el.sazumi_emoji_tray.classList.add("hidden");
  sazumi_el.sazumi_mobile_menu.classList.toggle("hidden");
};

sazumi_el.sazumi_ttl_btn.onclick = sazumi_cycle_ttl;
sazumi_el.sazumi_m_ttl_btn.onclick = sazumi_cycle_ttl;
sazumi_el.sazumi_sound_btn.onclick = sazumi_toggle_sound;
sazumi_el.sazumi_m_sound_btn.onclick = sazumi_toggle_sound;
sazumi_el.sazumi_blur_btn.onclick = sazumi_toggle_blur;
sazumi_el.sazumi_m_blur_btn.onclick = sazumi_toggle_blur;
sazumi_el.sazumi_blur_shield.onclick = sazumi_toggle_blur;
sazumi_el.sazumi_verify_btn.onclick = sazumi_open_verify;
sazumi_el.sazumi_m_verify_btn.onclick = sazumi_open_verify;

sazumi_el.sazumi_modal_close.onclick = () => {
  sazumi_el.sazumi_security_modal.classList.add("hidden");
};

sazumi_el.sazumi_copy_fp_btn.onclick = async () => {
  try {
    await navigator.clipboard.writeText(sazumi_state.sazumi_fingerprint);
    sazumi_toast("Fingerprint copied", "ph-copy");
  } catch {}
};

sazumi_el.sazumi_report_btn.onclick = () => {
  sazumi_el.sazumi_security_modal.classList.add("hidden");
  sazumi_socket.emit("sazumi_report_peer");
  sazumi_toast("Peer reported & skipped", "ph-shield-warning");
  sazumi_start_search(false);
};

sazumi_el.sazumi_lightbox.onclick = () => {
  sazumi_el.sazumi_lightbox.classList.add("hidden");
};

sazumi_el.sazumi_delete_cancel.onclick = sazumi_close_delete_confirm;

sazumi_el.sazumi_delete_confirm.onclick = () => {
  const sazumi_target_id = sazumi_state.sazumi_pending_delete_id;
  sazumi_close_delete_confirm();
  if (!sazumi_target_id) return;
  sazumi_stop_active_audio();
  sazumi_remove_message_dom(sazumi_target_id);
  if (sazumi_state.sazumi_connected) {
    sazumi_socket.emit("sazumi_delete_msg", { sazumi_id: sazumi_target_id });
  }
  sazumi_toast("Deleted for everyone", "ph-trash");
};

document.addEventListener("click", (sazumi_ev) => {
  if (!sazumi_el.sazumi_mobile_menu.contains(sazumi_ev.target) && !sazumi_el.sazumi_menu_btn.contains(sazumi_ev.target)) {
    sazumi_el.sazumi_mobile_menu.classList.add("hidden");
  }
  sazumi_hide_active_actions();
});

document.addEventListener("keydown", (sazumi_ev) => {
  if (sazumi_state.sazumi_vo_open_id) {
    const sazumi_k = sazumi_ev.key.toLowerCase();
    const sazumi_mod = sazumi_ev.ctrlKey || sazumi_ev.metaKey;
    if (
      sazumi_ev.key === "PrintScreen" ||
      sazumi_ev.key === "F12" ||
      (sazumi_ev.metaKey && sazumi_ev.shiftKey) ||
      (sazumi_mod && ["s", "p", "u", "c"].includes(sazumi_k)) ||
      (sazumi_mod && sazumi_ev.shiftKey && ["i", "j", "c", "s"].includes(sazumi_k))
    ) {
      sazumi_ev.preventDefault();
      sazumi_blackout_vo_canvas();
      sazumi_emit_vo_alert();
      sazumi_close_vo_viewer();
      return;
    }
    if (sazumi_ev.key === "Escape") {
      sazumi_close_vo_viewer();
      return;
    }
  }
  if ((sazumi_ev.ctrlKey || sazumi_ev.metaKey) && sazumi_ev.key.toLowerCase() === "b") {
    if (!sazumi_el.sazumi_chat_view.classList.contains("hidden")) {
      sazumi_ev.preventDefault();
      sazumi_toggle_blur();
    }
  }
  if (sazumi_ev.key === "Escape" && !sazumi_el.sazumi_chat_view.classList.contains("hidden")) {
    if (!sazumi_el.sazumi_img_modal.classList.contains("hidden")) {
      sazumi_close_img_modal();
      return;
    }
    if (sazumi_state.sazumi_recording) {
      sazumi_stop_recording(true);
      return;
    }
    if (!sazumi_el.sazumi_lightbox.classList.contains("hidden")) {
      sazumi_el.sazumi_lightbox.classList.add("hidden");
      return;
    }
    if (!sazumi_el.sazumi_security_modal.classList.contains("hidden")) {
      sazumi_el.sazumi_security_modal.classList.add("hidden");
      return;
    }
    if (!sazumi_el.sazumi_delete_modal.classList.contains("hidden")) {
      sazumi_close_delete_confirm();
      return;
    }
    const sazumi_now = Date.now();
    if (sazumi_now - sazumi_state.sazumi_esc_time < 1800) {
      sazumi_start_search(false);
      sazumi_state.sazumi_esc_time = 0;
    } else {
      sazumi_state.sazumi_esc_time = sazumi_now;
      sazumi_toast("Press Esc again to skip", "ph-fast-forward");
    }
  }
});

const sazumi_apk_btn = document.getElementById("sazumi_apk_btn");
if (sazumi_apk_btn && sazumi_is_native_secure()) {
  sazumi_apk_btn.classList.add("hidden");
}

sazumi_el.sazumi_self_avatar_icon.className = `ph-fill ${sazumi_state.sazumi_avatar} text-xl`;
sazumi_sync_send_btn();
sazumi_load_drm_config();
sazumi_restore_session();

package com.sazumicloud.chat;

import android.Manifest;
import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ObjectAnimator;
import android.animation.PropertyValuesHolder;
import android.animation.ValueAnimator;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.animation.PathInterpolator;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends AppCompatActivity {
    private static final int SAZUMI_FILE_REQ = 1001;
    private static final int SAZUMI_AUDIO_REQ = 1002;
    private WebView sazumi_web;
    private FrameLayout sazumi_splash;
    private FrameLayout sazumi_offline;
    private TextView sazumi_retry_btn;
    private ValueCallback<Uri[]> sazumi_file_cb;
    private PermissionRequest sazumi_pending_perm;
    private ConnectivityManager sazumi_cm;
    private ConnectivityManager.NetworkCallback sazumi_net_cb;
    private boolean sazumi_page_ready = false;
    private boolean sazumi_min_done = false;
    private boolean sazumi_splash_hidden = false;
    private boolean sazumi_has_error = false;
    private final List<ObjectAnimator> sazumi_wave_anims = new ArrayList<>();
    private final Handler sazumi_handler = new Handler(Looper.getMainLooper());

    public class SazumiBridge {
        @JavascriptInterface
        public boolean isSecureApp() {
            return true;
        }

        @JavascriptInterface
        public void setSecure(final boolean sazumi_enable) {
            runOnUiThread(() -> {
                if (sazumi_enable) {
                    getWindow().setFlags(
                        WindowManager.LayoutParams.FLAG_SECURE,
                        WindowManager.LayoutParams.FLAG_SECURE
                    );
                } else {
                    getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
                }
            });
        }
    }

    private int sazumi_dp(int sazumi_val) {
        return Math.round(sazumi_val * getResources().getDisplayMetrics().density);
    }

    private boolean sazumi_is_online() {
        try {
            if (sazumi_cm == null) return true;
            Network sazumi_net = sazumi_cm.getActiveNetwork();
            if (sazumi_net == null) return false;
            NetworkCapabilities sazumi_cap = sazumi_cm.getNetworkCapabilities(sazumi_net);
            return sazumi_cap != null && sazumi_cap.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        } catch (Exception sazumi_e) {
            return true;
        }
    }

    private FrameLayout sazumi_build_splash() {
        FrameLayout sazumi_layer = new FrameLayout(this);
        sazumi_layer.setLayoutParams(new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));

        GradientDrawable sazumi_bg = new GradientDrawable(
            GradientDrawable.Orientation.TOP_BOTTOM,
            new int[]{Color.parseColor("#130C24"), Color.parseColor("#060609"), Color.parseColor("#0B0714")}
        );
        sazumi_layer.setBackground(sazumi_bg);

        LinearLayout sazumi_center = new LinearLayout(this);
        sazumi_center.setOrientation(LinearLayout.VERTICAL);
        sazumi_center.setGravity(Gravity.CENTER_HORIZONTAL);
        sazumi_center.setClipChildren(false);
        sazumi_center.setClipToPadding(false);
        int sazumi_hpad = sazumi_dp(24);
        sazumi_center.setPadding(sazumi_hpad, 0, sazumi_hpad, 0);
        sazumi_center.setLayoutParams(new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.WRAP_CONTENT,
            Gravity.CENTER
        ));

        LinearLayout sazumi_brand_row = new LinearLayout(this);
        sazumi_brand_row.setOrientation(LinearLayout.HORIZONTAL);
        sazumi_brand_row.setGravity(Gravity.CENTER);
        sazumi_brand_row.setClipChildren(false);
        sazumi_brand_row.setClipToPadding(false);
        sazumi_brand_row.setLayoutParams(new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ));

        ImageView sazumi_img = new ImageView(this);
        int sazumi_logo_px = sazumi_dp(38);
        LinearLayout.LayoutParams sazumi_ilp = new LinearLayout.LayoutParams(sazumi_logo_px, sazumi_logo_px);
        sazumi_ilp.rightMargin = sazumi_dp(11);
        sazumi_img.setLayoutParams(sazumi_ilp);
        sazumi_img.setScaleType(ImageView.ScaleType.FIT_CENTER);
        sazumi_img.setAdjustViewBounds(true);
        sazumi_img.setImageResource(R.drawable.sazumi_logo);

        TextView sazumi_title = new TextView(this);
        sazumi_title.setLayoutParams(new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ));
        sazumi_title.setText("Sazumi Chat");
        sazumi_title.setTextColor(Color.WHITE);
        sazumi_title.setTextSize(TypedValue.COMPLEX_UNIT_DIP, 22);
        sazumi_title.setTypeface(Typeface.create("sans-serif-medium", Typeface.BOLD));
        sazumi_title.setSingleLine(true);
        sazumi_title.setIncludeFontPadding(false);

        sazumi_brand_row.addView(sazumi_img);
        sazumi_brand_row.addView(sazumi_title);

        TextView sazumi_sub = new TextView(this);
        sazumi_sub.setText("Speak Freely. Leave No Trace.");
        sazumi_sub.setTextColor(Color.parseColor("#9CA3AF"));
        sazumi_sub.setTextSize(TypedValue.COMPLEX_UNIT_DIP, 12);
        sazumi_sub.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams sazumi_slp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        sazumi_slp.topMargin = sazumi_dp(12);
        sazumi_slp.bottomMargin = sazumi_dp(24);
        sazumi_sub.setLayoutParams(sazumi_slp);

        LinearLayout sazumi_bars = new LinearLayout(this);
        sazumi_bars.setOrientation(LinearLayout.HORIZONTAL);
        sazumi_bars.setGravity(Gravity.CENTER);
        sazumi_bars.setClipChildren(false);
        sazumi_bars.setClipToPadding(false);
        sazumi_bars.setLayoutParams(new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            sazumi_dp(24)
        ));
        PathInterpolator sazumi_sine = new PathInterpolator(0.45f, 0f, 0.55f, 1f);
        for (int sazumi_i = 0; sazumi_i < 5; sazumi_i++) {
            View sazumi_bar = new View(this);
            LinearLayout.LayoutParams sazumi_blp = new LinearLayout.LayoutParams(sazumi_dp(3), sazumi_dp(18));
            if (sazumi_i > 0) sazumi_blp.leftMargin = sazumi_dp(5);
            sazumi_bar.setLayoutParams(sazumi_blp);

            GradientDrawable sazumi_bd = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM,
                new int[]{Color.parseColor("#F5F3FF"), Color.parseColor("#A78BFA")}
            );
            sazumi_bd.setCornerRadius(sazumi_dp(4));
            sazumi_bar.setBackground(sazumi_bd);
            sazumi_bar.setLayerType(View.LAYER_TYPE_HARDWARE, null);
            sazumi_bar.setScaleY(0.28f);
            sazumi_bar.setAlpha(0.36f);

            ObjectAnimator sazumi_anim = ObjectAnimator.ofPropertyValuesHolder(
                sazumi_bar,
                PropertyValuesHolder.ofFloat(View.SCALE_Y, 0.28f, 1.0f),
                PropertyValuesHolder.ofFloat(View.ALPHA, 0.36f, 1.0f)
            );
            sazumi_anim.setDuration(540);
            sazumi_anim.setStartDelay(sazumi_i * 110L);
            sazumi_anim.setRepeatMode(ValueAnimator.REVERSE);
            sazumi_anim.setRepeatCount(ValueAnimator.INFINITE);
            sazumi_anim.setInterpolator(sazumi_sine);
            sazumi_anim.start();
            sazumi_wave_anims.add(sazumi_anim);
            sazumi_bars.addView(sazumi_bar);
        }

        sazumi_center.addView(sazumi_brand_row);
        sazumi_center.addView(sazumi_sub);
        sazumi_center.addView(sazumi_bars);
        sazumi_layer.addView(sazumi_center);

        TextView sazumi_foot = new TextView(this);
        sazumi_foot.setText("Powered By PT SAZUMI CLOUD INC");
        sazumi_foot.setTextColor(Color.parseColor("#6B7280"));
        sazumi_foot.setTextSize(11);
        FrameLayout.LayoutParams sazumi_flp = new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.WRAP_CONTENT,
            FrameLayout.LayoutParams.WRAP_CONTENT,
            Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL
        );
        sazumi_flp.bottomMargin = sazumi_dp(28);
        sazumi_foot.setLayoutParams(sazumi_flp);
        sazumi_layer.addView(sazumi_foot);

        PathInterpolator sazumi_ease = new PathInterpolator(0.22f, 1f, 0.36f, 1f);
        sazumi_brand_row.setAlpha(0f);
        sazumi_brand_row.setTranslationY(sazumi_dp(10));
        sazumi_brand_row.animate()
            .alpha(1f)
            .translationY(0f)
            .setDuration(540)
            .setInterpolator(sazumi_ease)
            .start();

        sazumi_sub.setAlpha(0f);
        sazumi_sub.setTranslationY(sazumi_dp(10));
        sazumi_sub.animate()
            .alpha(1f)
            .translationY(0f)
            .setStartDelay(140)
            .setDuration(520)
            .setInterpolator(sazumi_ease)
            .start();

        return sazumi_layer;
    }

    private FrameLayout sazumi_build_offline() {
        FrameLayout sazumi_layer = new FrameLayout(this);
        sazumi_layer.setLayoutParams(new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));
        sazumi_layer.setBackgroundColor(Color.TRANSPARENT);
        sazumi_layer.setVisibility(View.GONE);

        LinearLayout sazumi_box = new LinearLayout(this);
        sazumi_box.setOrientation(LinearLayout.VERTICAL);
        sazumi_box.setGravity(Gravity.CENTER);
        FrameLayout.LayoutParams sazumi_blp = new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.WRAP_CONTENT,
            FrameLayout.LayoutParams.WRAP_CONTENT,
            Gravity.CENTER
        );
        int sazumi_margin = sazumi_dp(32);
        sazumi_blp.setMargins(sazumi_margin, 0, sazumi_margin, 0);
        sazumi_box.setLayoutParams(sazumi_blp);

        TextView sazumi_head = new TextView(this);
        sazumi_head.setText("No Internet Connection");
        sazumi_head.setTextColor(Color.WHITE);
        sazumi_head.setTextSize(18);
        sazumi_head.setTypeface(Typeface.create("sans-serif-medium", Typeface.BOLD));
        sazumi_head.setGravity(Gravity.CENTER);

        TextView sazumi_desc = new TextView(this);
        sazumi_desc.setText("Check your connection and try again.");
        sazumi_desc.setTextColor(Color.parseColor("#9CA3AF"));
        sazumi_desc.setTextSize(13);
        sazumi_desc.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams sazumi_dlp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        sazumi_dlp.topMargin = sazumi_dp(8);
        sazumi_dlp.bottomMargin = sazumi_dp(22);
        sazumi_desc.setLayoutParams(sazumi_dlp);

        sazumi_retry_btn = new TextView(this);
        sazumi_retry_btn.setText("Try Again");
        sazumi_retry_btn.setTextColor(Color.WHITE);
        sazumi_retry_btn.setTextSize(13);
        sazumi_retry_btn.setTypeface(Typeface.create("sans-serif-medium", Typeface.BOLD));
        sazumi_retry_btn.setGravity(Gravity.CENTER);
        sazumi_retry_btn.setPadding(sazumi_dp(28), sazumi_dp(12), sazumi_dp(28), sazumi_dp(12));
        GradientDrawable sazumi_btn_bg = new GradientDrawable(
            GradientDrawable.Orientation.TOP_BOTTOM,
            new int[]{Color.parseColor("#88818CF8"), Color.parseColor("#994F46E5")}
        );
        sazumi_btn_bg.setCornerRadius(sazumi_dp(99));
        sazumi_btn_bg.setStroke(sazumi_dp(1), Color.parseColor("#55FFFFFF"));
        sazumi_retry_btn.setBackground(sazumi_btn_bg);
        sazumi_retry_btn.setOnClickListener(sazumi_v -> sazumi_retry_load());

        sazumi_box.addView(sazumi_head);
        sazumi_box.addView(sazumi_desc);
        sazumi_box.addView(sazumi_retry_btn);
        sazumi_layer.addView(sazumi_box);

        return sazumi_layer;
    }

    private void sazumi_show_offline() {
        sazumi_has_error = true;
        sazumi_web.setVisibility(View.INVISIBLE);
        sazumi_try_hide_splash(true);
        if (sazumi_offline.getVisibility() != View.VISIBLE) {
            sazumi_offline.setAlpha(0f);
            sazumi_offline.setVisibility(View.VISIBLE);
            sazumi_offline.animate()
                .alpha(1f)
                .setDuration(260)
                .setInterpolator(new PathInterpolator(0.22f, 1f, 0.36f, 1f))
                .start();
        }
        sazumi_retry_btn.setText("Try Again");
    }

    private void sazumi_hide_offline() {
        sazumi_web.setVisibility(View.VISIBLE);
        if (sazumi_offline.getVisibility() == View.VISIBLE) {
            sazumi_offline.animate()
                .alpha(0f)
                .setDuration(240)
                .setListener(new AnimatorListenerAdapter() {
                    @Override
                    public void onAnimationEnd(Animator sazumi_a) {
                        sazumi_offline.setVisibility(View.GONE);
                    }
                })
                .start();
        }
    }

    private void sazumi_retry_load() {
        if (!sazumi_is_online()) {
            sazumi_retry_btn.setText("Still Offline");
            sazumi_handler.postDelayed(() -> sazumi_retry_btn.setText("Try Again"), 1100);
            return;
        }
        sazumi_has_error = false;
        sazumi_retry_btn.setText("Connecting...");
        sazumi_web.loadUrl(getString(R.string.sazumi_server_url));
    }

    private void sazumi_try_hide_splash(boolean sazumi_force) {
        if (sazumi_splash_hidden || sazumi_splash == null) return;
        if (!sazumi_force && (!sazumi_page_ready || !sazumi_min_done)) return;
        sazumi_splash_hidden = true;

        sazumi_splash.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        sazumi_splash.animate()
            .alpha(0f)
            .scaleX(1.03f)
            .scaleY(1.03f)
            .setDuration(380)
            .setInterpolator(new PathInterpolator(0.22f, 1f, 0.36f, 1f))
            .setListener(new AnimatorListenerAdapter() {
                @Override
                public void onAnimationEnd(Animator sazumi_a) {
                    for (ObjectAnimator sazumi_anim : sazumi_wave_anims) {
                        sazumi_anim.cancel();
                    }
                    sazumi_wave_anims.clear();
                    sazumi_splash.setLayerType(View.LAYER_TYPE_NONE, null);
                    sazumi_splash.setVisibility(View.GONE);
                }
            })
            .start();
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle sazumi_saved) {
        super.onCreate(sazumi_saved);

        sazumi_cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);

        FrameLayout sazumi_root = new FrameLayout(this);
        sazumi_root.setBackgroundColor(Color.parseColor("#060609"));

        sazumi_web = new WebView(this);
        sazumi_web.setBackgroundColor(Color.parseColor("#060609"));
        sazumi_web.setLayoutParams(new FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        ));

        sazumi_offline = sazumi_build_offline();
        sazumi_splash = sazumi_build_splash();
        sazumi_root.addView(sazumi_web);
        sazumi_root.addView(sazumi_offline);
        sazumi_root.addView(sazumi_splash);
        setContentView(sazumi_root);

        WebSettings sazumi_set = sazumi_web.getSettings();
        sazumi_set.setJavaScriptEnabled(true);
        sazumi_set.setDomStorageEnabled(true);
        sazumi_set.setMediaPlaybackRequiresUserGesture(false);
        sazumi_set.setAllowFileAccess(true);
        sazumi_set.setAllowContentAccess(true);
        sazumi_set.setCacheMode(WebSettings.LOAD_NO_CACHE);

        sazumi_web.addJavascriptInterface(new SazumiBridge(), "SazumiNative");
        sazumi_web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView sazumi_v, String sazumi_url) {
                super.onPageFinished(sazumi_v, sazumi_url);
                if (sazumi_has_error) return;
                sazumi_page_ready = true;
                sazumi_hide_offline();
                sazumi_try_hide_splash(false);
            }

            @Override
            public void onReceivedError(WebView sazumi_v, WebResourceRequest sazumi_req, WebResourceError sazumi_err) {
                if (sazumi_req != null && sazumi_req.isForMainFrame()) {
                    sazumi_v.stopLoading();
                    sazumi_show_offline();
                }
            }
        });

        sazumi_web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest sazumi_req) {
                runOnUiThread(() -> {
                    if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO)
                            == PackageManager.PERMISSION_GRANTED) {
                        sazumi_req.grant(sazumi_req.getResources());
                    } else {
                        sazumi_pending_perm = sazumi_req;
                        ActivityCompat.requestPermissions(
                            MainActivity.this,
                            new String[]{Manifest.permission.RECORD_AUDIO},
                            SAZUMI_AUDIO_REQ
                        );
                    }
                });
            }

            @Override
            public boolean onShowFileChooser(WebView sazumi_view, ValueCallback<Uri[]> sazumi_cb, FileChooserParams sazumi_params) {
                if (sazumi_file_cb != null) {
                    sazumi_file_cb.onReceiveValue(null);
                }
                sazumi_file_cb = sazumi_cb;
                Intent sazumi_intent = new Intent(Intent.ACTION_GET_CONTENT);
                sazumi_intent.addCategory(Intent.CATEGORY_OPENABLE);
                sazumi_intent.setType("image/*");
                try {
                    startActivityForResult(Intent.createChooser(sazumi_intent, "Select Photo"), SAZUMI_FILE_REQ);
                } catch (Exception sazumi_err) {
                    sazumi_file_cb = null;
                    return false;
                }
                return true;
            }
        });

        try {
            if (sazumi_cm != null) {
                sazumi_net_cb = new ConnectivityManager.NetworkCallback() {
                    @Override
                    public void onAvailable(@NonNull Network sazumi_network) {
                        runOnUiThread(() -> {
                            if (sazumi_has_error) sazumi_retry_load();
                        });
                    }
                };
                sazumi_cm.registerDefaultNetworkCallback(sazumi_net_cb);
            }
        } catch (Exception sazumi_e) {}

        sazumi_handler.postDelayed(() -> {
            if (!sazumi_is_online()) {
                sazumi_show_offline();
            } else {
                sazumi_web.loadUrl(getString(R.string.sazumi_server_url));
            }
        }, 160);

        sazumi_handler.postDelayed(() -> {
            sazumi_min_done = true;
            sazumi_try_hide_splash(false);
        }, 1350);

        sazumi_handler.postDelayed(() -> {
            if (!sazumi_page_ready && !sazumi_is_online()) {
                sazumi_show_offline();
            } else {
                sazumi_try_hide_splash(true);
            }
        }, 4500);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        try {
            if (sazumi_cm != null && sazumi_net_cb != null) {
                sazumi_cm.unregisterNetworkCallback(sazumi_net_cb);
            }
        } catch (Exception sazumi_e) {}
    }

    @Override
    public void onRequestPermissionsResult(int sazumi_code, @NonNull String[] sazumi_perms, @NonNull int[] sazumi_res) {
        super.onRequestPermissionsResult(sazumi_code, sazumi_perms, sazumi_res);
        if (sazumi_code == SAZUMI_AUDIO_REQ && sazumi_pending_perm != null) {
            if (sazumi_res.length > 0 && sazumi_res[0] == PackageManager.PERMISSION_GRANTED) {
                sazumi_pending_perm.grant(sazumi_pending_perm.getResources());
            } else {
                sazumi_pending_perm.deny();
            }
            sazumi_pending_perm = null;
        }
    }

    @Override
    protected void onActivityResult(int sazumi_req, int sazumi_res, Intent sazumi_data) {
        super.onActivityResult(sazumi_req, sazumi_res, sazumi_data);
        if (sazumi_req == SAZUMI_FILE_REQ && sazumi_file_cb != null) {
            Uri[] sazumi_uris = WebChromeClient.FileChooserParams.parseResult(sazumi_res, sazumi_data);
            if (sazumi_uris == null && sazumi_res == Activity.RESULT_OK && sazumi_data != null) {
                if (sazumi_data.getData() != null) {
                    sazumi_uris = new Uri[]{sazumi_data.getData()};
                } else if (sazumi_data.getClipData() != null) {
                    ClipData sazumi_clip = sazumi_data.getClipData();
                    int sazumi_cnt = sazumi_clip.getItemCount();
                    sazumi_uris = new Uri[sazumi_cnt];
                    for (int sazumi_i = 0; sazumi_i < sazumi_cnt; sazumi_i++) {
                        sazumi_uris[sazumi_i] = sazumi_clip.getItemAt(sazumi_i).getUri();
                    }
                }
            }
            sazumi_file_cb.onReceiveValue(sazumi_uris);
            sazumi_file_cb = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (sazumi_web != null && sazumi_web.canGoBack() && !sazumi_has_error) {
            sazumi_web.goBack();
        } else {
            super.onBackPressed();
        }
    }
}

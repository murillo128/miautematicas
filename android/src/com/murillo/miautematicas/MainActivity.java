package com.murillo.miautematicas;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.view.Gravity;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.ValueCallback;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Button;
import android.widget.ImageView;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.Collections;
import java.util.Locale;

/** An offline shell. Every page and sound is part of the installed APK. */
public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final String START = ORIGIN + "/assets/index.html";
    private static final int PAPER = Color.rgb(255, 249, 239);
    private WebView web;
    private FrameLayout contentRoot;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(PAPER);
        // Android 7 cannot draw dark navigation buttons on a light background.
        getWindow().setNavigationBarColor(Build.VERSION.SDK_INT >= 26 ? PAPER : Color.rgb(40, 52, 59));
        if (Build.VERSION.SDK_INT >= 29) {
            getWindow().setStatusBarContrastEnforced(false);
            getWindow().setNavigationBarContrastEnforced(false);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
        } else {
            int flags = View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (Build.VERSION.SDK_INT >= 26) flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            getWindow().getDecorView().setSystemUiVisibility(flags);
        }

        final FrameLayout root = new FrameLayout(this);
        contentRoot = root;
        root.setBackgroundColor(PAPER);
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                if (Build.VERSION.SDK_INT >= 30) {
                    int safeTypes = WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout();
                    Insets bars = insets.getInsets(safeTypes);
                    view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                    // The native container already reserves these edges. Send explicit
                    // zeroes so WebView clears its CSS safe areas, also after rotation.
                    // Preserve other inset types, including the keyboard.
                    return new WindowInsets.Builder(insets)
                        .setInsets(safeTypes, Insets.NONE)
                        .setInsetsIgnoringVisibility(safeTypes, Insets.NONE)
                        .setDisplayCutout(null)
                        .build();
                }
                view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
                WindowInsets remaining = insets.replaceSystemWindowInsets(0, 0, 0, 0).consumeStableInsets();
                return Build.VERSION.SDK_INT >= 28 ? remaining.consumeDisplayCutout() : remaining;
            }
        });
        web = new WebView(this);
        web.setBackgroundColor(PAPER);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        settings.setDefaultTextEncodingName("UTF-8");
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest request) { request.deny(); }
        });
        // Keep the API 26 callback in a separate class so Android 7 never needs
        // to load the newer RenderProcessGoneDetail type.
        web.setWebViewClient(Build.VERSION.SDK_INT >= 26 ? new RecoveringWebClient() : new LocalWebClient());
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        // PhoneWindow.getInsetsController() dereferences its DecorView. That view
        // does not exist until setContentView/getDecorView has installed it.
        // Apply appearance only after the content is installed and attached.
        if (Build.VERSION.SDK_INT >= 30) {
            root.post(new Runnable() {
                @Override public void run() {
                    WindowInsetsController controller = getWindow().getDecorView().getWindowInsetsController();
                    if (controller != null) controller.setSystemBarsAppearance(
                        WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS |
                        WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                        WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS |
                        WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
                }
            });
        }
        root.requestApplyInsets();
        web.loadUrl(START);
    }

    private class LocalWebClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !isLocal(request.getUrl());
        }
        @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return !isLocal(Uri.parse(url));
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            return asset(request.getUrl());
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, String url) {
            return asset(Uri.parse(url));
        }
    }

    private final class RecoveringWebClient extends LocalWebClient {
        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            android.util.Log.w("Miautematicas", "WebView renderer ended; crash=" + detail.didCrash());
            ViewParent parent = view.getParent();
            if (parent instanceof ViewGroup) ((ViewGroup) parent).removeView(view);
            if (web == view) web = null;
            view.destroy();
            if (!isFinishing() && !isDestroyed() && contentRoot != null) showRetryScreen();
            // This callback explicitly handles renderer loss. There is no
            // automatic retry loop: reopening requires a deliberate tap.
            return true;
        }
    }

    private int dp(int value) {
        return (int) (value * getResources().getDisplayMetrics().density + 0.5f);
    }

    private void showRetryScreen() {
        contentRoot.removeAllViews();
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setPadding(dp(24), dp(16), dp(24), dp(24));
        ImageView kitten = new ImageView(this);
        kitten.setImageResource(R.mipmap.ic_launcher);
        kitten.setContentDescription("Un gatito te espera");
        panel.addView(kitten, new LinearLayout.LayoutParams(dp(112), dp(112)));
        TextView title = new TextView(this);
        title.setText("¡Volvemos enseguida!");
        title.setTextColor(Color.rgb(38, 63, 66));
        title.setTextSize(24);
        title.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        title.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams titleLayout = new LinearLayout.LayoutParams(-1, -2);
        titleLayout.topMargin = dp(20);
        panel.addView(title, titleLayout);
        TextView message = new TextView(this);
        message.setText("El juego se ha parado un momento.\nToca el botón para volver con los gatitos.");
        message.setTextColor(Color.rgb(66, 87, 87));
        message.setTextSize(17);
        message.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams textLayout = new LinearLayout.LayoutParams(-1, -2);
        textLayout.topMargin = dp(12);
        panel.addView(message, textLayout);
        Button retry = new Button(this);
        retry.setText("Volver a abrir");
        retry.setAllCaps(false);
        retry.setTextSize(18);
        retry.setTextColor(Color.WHITE);
        retry.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.rgb(38, 138, 122)));
        retry.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View view) { recreate(); }
        });
        LinearLayout.LayoutParams retryLayout = new LinearLayout.LayoutParams(-1, dp(58));
        retryLayout.topMargin = dp(24);
        panel.addView(retry, retryLayout);
        contentRoot.addView(panel, new FrameLayout.LayoutParams(-1, -1));
    }

    private boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && "appassets.androidplatform.net".equals(uri.getHost())
            && uri.getPort() == -1 && uri.getPath() != null && uri.getPath().startsWith("/assets/");
    }

    private WebResourceResponse asset(Uri uri) {
        if (!isLocal(uri)) return missing();
        String path = uri.getPath().substring("/assets/".length());
        if (path.length() == 0 || path.contains("..") || path.contains("\\") || path.startsWith("/")) return missing();
        try {
            InputStream data = getAssets().open(path);
            WebResourceResponse response = new WebResourceResponse(mime(path), "UTF-8", data);
            response.setResponseHeaders(Collections.singletonMap("Cache-Control", "no-cache"));
            return response;
        } catch (Exception ignored) { return missing(); }
    }

    private WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", Collections.emptyMap(),
            new ByteArrayInputStream(new byte[0]));
    }

    private String mime(String filename) {
        String name = filename.toLowerCase(Locale.ROOT);
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".js")) return "application/javascript";
        if (name.endsWith(".css")) return "text/css";
        if (name.endsWith(".svg")) return "image/svg+xml";
        if (name.endsWith(".png")) return "image/png";
        if (name.endsWith(".webp")) return "image/webp";
        if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
        if (name.endsWith(".wav")) return "audio/wav";
        if (name.endsWith(".mp3")) return "audio/mpeg";
        if (name.endsWith(".ogg")) return "audio/ogg";
        if (name.endsWith(".woff2")) return "font/woff2";
        if (name.endsWith(".woff")) return "font/woff";
        if (name.endsWith(".ttf")) return "font/ttf";
        if (name.endsWith(".otf")) return "font/otf";
        if (name.endsWith(".json")) return "application/json";
        return "application/octet-stream";
    }

    @Override public void onBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("(function(){try{return !!(window.MiauApp && window.MiauApp.handleBack && window.MiauApp.handleBack());}catch(e){return false;}})()", new ValueCallback<String>() {
            @Override public void onReceiveValue(String result) {
                if (!"true".equals(result)) finish();
            }
        });
    }

    @Override protected void onPause() {
        if (web != null) {
            web.evaluateJavascript("window.dispatchEvent(new Event('app-paused'));", null);
            web.onPause();
            web.pauseTimers();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (web != null) {
            web.resumeTimers();
            web.onResume();
            web.evaluateJavascript("window.dispatchEvent(new Event('app-resumed'));", null);
        }
    }

    @Override protected void onDestroy() {
        if (web != null) {
            web.stopLoading();
            web.loadUrl("about:blank");
            web.removeAllViews();
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}

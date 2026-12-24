package com.brainwave.app;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.webkit.WebView;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Print the page on screen, or save it as a PDF. A web view has no window.print() of its own. */
@CapacitorPlugin(name = "PagePrinter")
public class PagePrinterPlugin extends Plugin {

    @PluginMethod
    public void print(PluginCall call) {
        String title = call.getString("title", "BrainWave");
        getActivity().runOnUiThread(() -> {
            WebView page = getBridge().getWebView();
            PrintManager printer = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
            if (printer == null) { call.reject("This device can't print."); return; }
            printer.print(title, page.createPrintDocumentAdapter(title), new PrintAttributes.Builder().build());
            call.resolve();
        });
    }
}

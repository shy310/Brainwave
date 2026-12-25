package com.brainwave.app;

import android.Manifest;
import android.content.Intent;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * The phone's own voice and its speech recognition. A web view has neither, although Chrome on the same
 * phone has both. src/app/phoneVoice.ts gives them to the pages under the names the browser uses.
 */
@CapacitorPlugin(
    name = "PhoneVoice",
    permissions = { @Permission(strings = { Manifest.permission.RECORD_AUDIO }, alias = "microphone") }
)
public class PhoneVoicePlugin extends Plugin {

    private TextToSpeech tts;
    private boolean ready = false;
    private boolean failed = false;
    private final Map<String, Voice> known = new HashMap<>();
    /** Calls that came before the voices had loaded. */
    private final List<PluginCall> waiting = new ArrayList<>();
    private SpeechRecognizer ear;
    private String earId = "";

    // ---- Speaking ----

    @PluginMethod
    public void voices(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (ready || failed) { call.resolve(list()); return; }
            waiting.add(call);
            if (tts != null) return;
            tts = new TextToSpeech(getContext().getApplicationContext(), (status) -> getActivity().runOnUiThread(() -> {
                ready = status == TextToSpeech.SUCCESS && tts != null;
                failed = !ready;
                if (ready) tts.setOnUtteranceProgressListener(progress);
                JSObject answer = list();
                for (PluginCall c : waiting) c.resolve(answer);
                waiting.clear();
            }));
        });
    }

    private JSObject list() {
        JSArray voices = new JSArray();
        Set<Voice> all = null;
        // Some phones' engines answer with nothing, some throw.
        try { if (ready) all = tts.getVoices(); } catch (RuntimeException ignored) { }
        if (all != null) for (Voice v : all) {
            Set<String> features = v.getFeatures();
            if (v.getLocale() == null || (features != null && features.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))) continue;
            known.put(v.getName(), v);
            JSObject o = new JSObject();
            o.put("name", v.getName());
            o.put("lang", v.getLocale().toLanguageTag());
            o.put("local", !v.isNetworkConnectionRequired());
            o.put("quality", v.getQuality());
            voices.put(o);
        }
        JSObject answer = new JSObject();
        answer.put("voices", voices);
        answer.put("canListen", SpeechRecognizer.isRecognitionAvailable(getContext()));
        return answer;
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String id = call.getString("id", "");
        getActivity().runOnUiThread(() -> {
            call.resolve();
            Voice voice = known.get(call.getString("voice", ""));
            if (!ready || voice == null) { said(id, "error", 0); return; }
            tts.setVoice(voice);
            tts.setSpeechRate(call.getFloat("rate", 1f));
            tts.setPitch(call.getFloat("pitch", 1f));
            if (tts.speak(call.getString("text", ""), TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) said(id, "error", 0);
        });
    }

    @PluginMethod
    public void hush(PluginCall call) {
        getActivity().runOnUiThread(() -> { if (ready) tts.stop(); call.resolve(); });
    }

    private void said(String id, String what, int at) {
        JSObject o = new JSObject();
        o.put("id", id);
        o.put("what", what);
        o.put("at", at);
        notifyListeners("said", o);
    }

    private final UtteranceProgressListener progress = new UtteranceProgressListener() {
        @Override public void onStart(String id) { said(id, "start", 0); }
        @Override public void onDone(String id) { said(id, "end", 0); }
        @Override public void onError(String id) { said(id, "error", 0); }
        @Override public void onError(String id, int code) { said(id, "error", 0); }
        /** The word that begins now (Android 8 and newer). */
        @Override public void onRangeStart(String id, int start, int end, int frame) { said(id, "boundary", start); }
    };

    // ---- Listening ----

    @PluginMethod
    public void listen(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            requestPermissionForAlias("microphone", call, "afterMicrophone");
            return;
        }
        hear(call);
    }

    @PermissionCallback
    private void afterMicrophone(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) { hear(call); return; }
        call.resolve();
        String id = call.getString("id", "");
        heard(id, "error", "not-allowed");
        heard(id, "end", "");
    }

    private void hear(PluginCall call) {
        String id = call.getString("id", "");
        getActivity().runOnUiThread(() -> {
            call.resolve();
            letGo();
            ear = SpeechRecognizer.createSpeechRecognizer(getContext());
            earId = id;
            ear.setRecognitionListener(new Ear(id));
            ear.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, call.getString("lang", "en-US"))
                .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName())
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true));
        });
    }

    /** Stop listening, and still answer with what was heard. */
    @PluginMethod
    public void enough(PluginCall call) {
        getActivity().runOnUiThread(() -> { if (ear != null && earId.equals(call.getString("id", ""))) ear.stopListening(); call.resolve(); });
    }

    /** Stop listening and forget it. */
    @PluginMethod
    public void ignore(PluginCall call) {
        getActivity().runOnUiThread(() -> { if (earId.equals(call.getString("id", ""))) letGo(); call.resolve(); });
    }

    private void letGo() {
        if (ear != null) ear.destroy();
        ear = null;
        earId = "";
    }

    private void heard(String id, String what, String text) {
        JSObject o = new JSObject();
        o.put("id", id);
        o.put("what", what);
        o.put("text", text);
        notifyListeners("heard", o);
    }

    private class Ear implements RecognitionListener {
        private final String id;
        private boolean over = false;

        Ear(String id) { this.id = id; }

        private void tell(String what, Bundle results) {
            ArrayList<String> words = results == null ? null : results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            if (!over && words != null && !words.isEmpty() && !words.get(0).isEmpty()) heard(id, what, words.get(0));
        }

        private void end() {
            if (over) return;
            over = true;
            // Before the page hears of it: it may start listening again at once.
            if (earId.equals(id)) letGo();
            heard(id, "end", "");
        }

        @Override public void onPartialResults(Bundle results) { tell("partial", results); }
        @Override public void onResults(Bundle results) { tell("final", results); end(); }
        @Override public void onError(int code) {
            if (!over) heard(id, "error", code == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "not-allowed"
                : code == SpeechRecognizer.ERROR_NO_MATCH || code == SpeechRecognizer.ERROR_SPEECH_TIMEOUT ? "no-speech"
                : code == SpeechRecognizer.ERROR_NETWORK || code == SpeechRecognizer.ERROR_NETWORK_TIMEOUT ? "network" : "aborted");
            end();
        }
        @Override public void onReadyForSpeech(Bundle params) { }
        @Override public void onBeginningOfSpeech() { }
        @Override public void onRmsChanged(float level) { }
        @Override public void onBufferReceived(byte[] buffer) { }
        @Override public void onEndOfSpeech() { }
        @Override public void onEvent(int type, Bundle params) { }
    }

    @Override
    protected void handleOnDestroy() {
        letGo();
        if (tts != null) tts.shutdown();
        tts = null;
        ready = false;
    }
}

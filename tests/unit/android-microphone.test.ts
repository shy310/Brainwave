import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('the Android app declares everything Capacitor asks for before a page may use the microphone', () => {
  const asks = readFileSync('node_modules/@capacitor/android/capacitor/src/main/java/com/getcapacitor/BridgeWebChromeClient.java', 'utf8');
  const forSound = asks.slice(asks.indexOf('resource.AUDIO_CAPTURE')).split('}')[0].match(/Manifest\.permission\.(\w+)/g)!.map((p) => p.split('.').pop());
  const has = readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8');
  expect(forSound).toContain('RECORD_AUDIO');
  expect(forSound.filter((p) => !has.includes(`android.permission.${p}"`))).toEqual([]);
});

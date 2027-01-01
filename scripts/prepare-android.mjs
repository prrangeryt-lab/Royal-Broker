import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root=process.cwd();
const app=path.join(root,'android/app');
const mp=path.join(app,'src/main/AndroidManifest.xml');
const logo=path.join(root,'www/assets/royal-broker-icon.svg');

let m=await fs.readFile(mp,'utf8');
if(!m.includes('android.permission.INTERNET')) m=m.replace('<application','<uses-permission android:name="android.permission.INTERNET" />\n    <application');
m=m.replace(/ android:(?:allowBackup|usesCleartextTraffic|label|networkSecurityConfig|icon|roundIcon)="[^"]*"/g,'');
m=m.replace('<application','<application android:allowBackup="false" android:usesCleartextTraffic="false" android:label="Royal Broker" android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher" android:networkSecurityConfig="@xml/network_security_config"');
await fs.writeFile(mp,m);

const xml=path.join(app,'src/main/res/xml');
await fs.mkdir(xml,{recursive:true});
await fs.writeFile(path.join(xml,'network_security_config.xml'),'<?xml version="1.0" encoding="utf-8"?>\n<network-security-config><base-config cleartextTrafficPermitted="false"><trust-anchors><certificates src="system"/></trust-anchors></base-config></network-security-config>');

const svg=await fs.readFile(logo);
const densities={mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192};
for(const [density,size] of Object.entries(densities)){
 const dir=path.join(app,'src/main/res',`mipmap-${density}`);
 await fs.mkdir(dir,{recursive:true});
 await sharp(svg).resize(size,size).png().toFile(path.join(dir,'ic_launcher.png'));
 await sharp(svg).resize(size,size).png().toFile(path.join(dir,'ic_launcher_foreground.png'));
}
const adaptive=path.join(app,'src/main/res/mipmap-anydpi-v26');
await fs.mkdir(adaptive,{recursive:true});
await fs.writeFile(path.join(adaptive,'ic_launcher.xml'),'<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>');
const values=path.join(app,'src/main/res/values');
await fs.mkdir(values,{recursive:true});
await fs.writeFile(path.join(values,'ic_launcher_colors.xml'),'<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#0b0e11</color></resources>');

const gd=path.join(app,'build.gradle');
let g=await fs.readFile(gd,'utf8');
if(!g.includes('versionCode')) g=g.replace(/(defaultConfig\\s*\\{)/,'$1\\n        versionCode 1\\n        versionName "1.0.0"');
await fs.writeFile(gd,g);
console.log('Applied the exact Royal Broker gold R SVG as the Android launcher icon.');

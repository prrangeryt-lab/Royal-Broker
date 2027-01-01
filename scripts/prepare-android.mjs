import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root=process.cwd();
const app=path.join(root,'android/app');
const mp=path.join(app,'src/main/AndroidManifest.xml');
const logoSvg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="92" fill="#0b0e11"/><rect x="22" y="22" width="468" height="468" rx="76" fill="none" stroke="#e7b84d" stroke-width="12"/><path d="M139 375V137h122c73 0 116 37 116 99 0 43-22 73-61 87l76 52h-89l-65-46h-28v46zm71-110h49c31 0 47-10 47-29s-16-29-47-29h-49z" fill="#e7b84d"/><text x="256" y="438" fill="#f8fafc" font-family="Arial,sans-serif" font-size="34" font-weight="700" text-anchor="middle" letter-spacing="8">ROYAL</text></svg>';

let m=await fs.readFile(mp,'utf8');
if(!m.includes('android.permission.INTERNET')) m=m.replace('<application','<uses-permission android:name="android.permission.INTERNET" />\n    <application');
m=m.replace(/ android:(?:allowBackup|usesCleartextTraffic|label|networkSecurityConfig|icon|roundIcon)="[^"]*"/g,'');
m=m.replace('<application','<application android:allowBackup="false" android:usesCleartextTraffic="false" android:label="Royal Broker" android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher" android:networkSecurityConfig="@xml/network_security_config"');
await fs.writeFile(mp,m);

const xml=path.join(app,'src/main/res/xml');
await fs.mkdir(xml,{recursive:true});
await fs.writeFile(path.join(xml,'network_security_config.xml'),'<?xml version="1.0" encoding="utf-8"?>\n<network-security-config><base-config cleartextTrafficPermitted="false"><trust-anchors><certificates src="system"/></trust-anchors></base-config></network-security-config>');

const svg=Buffer.from(logoSvg);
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

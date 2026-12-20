import {readdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

const imageDirectory=path.resolve('public/images');
const files=await readdir(imageDirectory);
const sourceFiles=files.filter(file=>/\.(png|jpe?g)$/i.test(file));
const versions={};

for(const file of sourceFiles){
  const source=path.join(imageDirectory,file);
  const sourceBuffer=await readFile(source);
  const version=createHash('sha1').update(sourceBuffer).digest('hex').slice(0,10);
  const webpOutput=source.replace(/\.(png|jpe?g)$/i,'.webp');
  const avifOutput=source.replace(/\.(png|jpe?g)$/i,'.avif');
  versions[`/images/${file}`]=version;
  versions[`/images/${path.basename(webpOutput)}`]=version;
  versions[`/images/${path.basename(avifOutput)}`]=version;
  await sharp(source).rotate().webp({quality:82,effort:4}).toFile(webpOutput);
  await sharp(source).rotate().avif({quality:55,effort:4}).toFile(avifOutput);
  console.log(`Optimized ${file} → WebP and AVIF`);
}

for(const file of files.filter(file=>/\.(avif|webp)$/i.test(file))){
  const key=`/images/${file}`;
  if(!versions[key]){
    const buffer=await readFile(path.join(imageDirectory,file));
    versions[key]=createHash('sha1').update(buffer).digest('hex').slice(0,10);
  }
}

await writeFile(
  path.resolve('src/data/image-versions.json'),
  JSON.stringify(versions,null,2)+'\n'
);

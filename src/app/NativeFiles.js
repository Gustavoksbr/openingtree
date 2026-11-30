// Saving files inside the Android app. Blob downloads (file-saver) do not
// work in a WebView, so on native we write with the Capacitor Filesystem
// plugin and fall back to the Android share sheet.
import { Capacitor } from '@capacitor/core'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

export function isNativeApp() {
    return Capacitor.isNativePlatform()
}

function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        let reader = new FileReader()
        reader.onload = () => {
            let result = reader.result
            resolve(result.substring(result.indexOf(',') + 1))
        }
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(blob)
    })
}

export async function saveBlobNative(blob, filename) {
    let data = await blobToBase64(blob)
    try {
        await Filesystem.writeFile({
            path: `OpeningTree/${filename}`,
            data: data,
            directory: Directory.Documents,
            recursive: true
        })
        return `Salvo em Documentos/OpeningTree/${filename}`
    } catch (e) {
        console.log('Could not write to Documents, sharing instead', e)
        let written = await Filesystem.writeFile({
            path: filename,
            data: data,
            directory: Directory.Cache
        })
        await Share.share({
            title: filename,
            files: [written.uri],
            dialogTitle: 'Salvar arquivo .tree'
        })
        return `Arquivo ${filename} pronto para salvar`
    }
}

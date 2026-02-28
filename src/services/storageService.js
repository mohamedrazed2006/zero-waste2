/**
 * Storage Service — Firebase Storage upload with progress tracking
 */
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';

/**
 * Upload an image file to Firebase Storage
 *
 * @param {File|Blob} file - The image file to upload
 * @param {string} path - Storage path (e.g., 'reports/reportId/image.jpg')
 * @param {function} onProgress - Progress callback (0-100)
 * @returns {Promise<string>} - Download URL of uploaded file
 */
export async function uploadImage(file, path, onProgress = null) {
    const storageRef = ref(storage, path);

    // Compress image if > 2MB
    const processedFile = file.size > 2 * 1024 * 1024
        ? await compressImage(file)
        : file;

    return new Promise((resolve, reject) => {
        const uploadTask = uploadBytesResumable(storageRef, processedFile);

        uploadTask.on(
            'state_changed',
            (snapshot) => {
                const progress = Math.round(
                    (snapshot.bytesTransferred / snapshot.totalBytes) * 100
                );
                if (onProgress) onProgress(progress);
            },
            (error) => {
                console.error('Upload error:', error);
                reject(error);
            },
            async () => {
                const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
                resolve(downloadUrl);
            }
        );
    });
}

/**
 * Upload multiple images for a report
 *
 * @param {File[]} files - Array of image files
 * @param {string} reportId - Report identifier
 * @param {function} onTotalProgress - Overall progress callback
 * @returns {Promise<string[]>} - Array of download URLs
 */
export async function uploadReportImages(files, reportId, onTotalProgress = null) {
    const urls = [];
    const total = files.length;

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const timestamp = Date.now();
        const ext = file.name?.split('.').pop() || 'jpg';
        const path = `reports/${reportId}/${timestamp}_${i}.${ext}`;

        const url = await uploadImage(file, path, (fileProgress) => {
            if (onTotalProgress) {
                const overall = Math.round(((i * 100 + fileProgress) / (total * 100)) * 100);
                onTotalProgress(overall);
            }
        });

        urls.push(url);
    }

    return urls;
}

/**
 * Compress an image using canvas
 *
 * @param {File|Blob} file
 * @param {number} maxWidth - Max width in pixels (default: 1920)
 * @param {number} quality - JPEG quality 0-1 (default: 0.8)
 * @returns {Promise<Blob>}
 */
async function compressImage(file, maxWidth = 1920, quality = 0.8) {
    return new Promise((resolve) => {
        const img = new Image();
        const url = URL.createObjectURL(file);

        img.onload = () => {
            const canvas = document.createElement('canvas');
            let { width, height } = img;

            if (width > maxWidth) {
                height = Math.round((height * maxWidth) / width);
                width = maxWidth;
            }

            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            canvas.toBlob(
                (blob) => {
                    URL.revokeObjectURL(url);
                    resolve(blob);
                },
                'image/jpeg',
                quality
            );
        };

        img.src = url;
    });
}

/**
 * Generate a thumbnail from a file
 */
export async function generateThumbnail(file, maxWidth = 200) {
    return compressImage(file, maxWidth, 0.6);
}

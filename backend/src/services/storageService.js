import fs from 'fs/promises';
import { createReadStream } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Local upload directory
const UPLOAD_DIR = path.join(__dirname, '../../uploads');

/**
 * Storage Service
 * Manages file storage
 * Supports: 'local' (default) and 's3'
 */

class LocalFileStorage {
    async initialize() {
        try {
            await fs.mkdir(UPLOAD_DIR, { recursive: true });
            return true;
        } catch {
            return false;
        }
    }

    // Multer handles the actual upload to disk for local,
    // so this just verifies the path or moves it if needed.
    // We assume the file is already at filePath coming from multer.
    async upload(file) {
        return file.path; // Return local path
    }

    async delete(filePath) {
        try {
            // Check if file exists in imports/uploads
            // Provide backwards compatibility if filePath is just a filename
            let targetPath = filePath;
            if (!path.isAbsolute(filePath)) {
                targetPath = path.join(UPLOAD_DIR, path.basename(filePath));
            }

            await fs.unlink(targetPath);
            return true;
        } catch (e) {
            console.warn(`Failed to delete local file ${filePath}:`, e.message);
            return false;
        }
    }

    async getStream(filePath) {
        return createReadStream(filePath);
    }
}

class S3FileStorage {
    constructor() {
        this.client = new S3Client({
            region: process.env.AWS_REGION,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
            }
        });
        this.bucket = process.env.AWS_BUCKET_NAME;
    }

    async initialize() {
        // Basic check
        return !!this.bucket;
    }

    async upload(file) {
        // Read file from the temporary multer path
        const fileContent = await fs.readFile(file.path);
        const uniqueKey = `documents/${Date.now()}-${file.originalname}`;

        await this.client.send(new PutObjectCommand({
            Bucket: this.bucket,
            Key: uniqueKey,
            Body: fileContent,
            ContentType: file.mimetype,
        }));

        // Clean up local temp file
        await fs.unlink(file.path);

        return uniqueKey; // Return S3 Key
    }

    async delete(fileKey) {
        await this.client.send(new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: fileKey,
        }));
        return true;
    }

    async getStream(fileKey) {
        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: fileKey,
        });
        const response = await this.client.send(command);
        return response.Body; // Node.js ReadableStream
    }
}

class StorageService {
    constructor() {
        this.storage = null;
        this.initialized = false;
        this.mode = 'local';
    }

    async initialize() {
        try {
            if (process.env.USE_S3 === 'true' && process.env.AWS_BUCKET_NAME) {
                console.log('☁️ Switching to AWS S3 Storage');
                this.storage = new S3FileStorage();
                this.mode = 's3';
            } else {
                console.log('💾 Using Local File Storage');
                this.storage = new LocalFileStorage();
                this.mode = 'local';
            }

            await this.storage.initialize();
            this.initialized = true;
            console.log(`✅ Storage service initialized (${this.mode})`);

        } catch (error) {
            console.error('❌ Error initializing storage service:', error);
            this.storage = new LocalFileStorage(); // Fallback
            this.mode = 'local';
        }
    }

    async uploadFile(file) {
        if (!this.initialized) await this.initialize();

        console.log(`Uploading file (${this.mode})...`);
        const location = await this.storage.upload(file);
        console.log(`✅ File stored at: ${location}`);

        return {
            location: location,
            type: this.mode
        };
    }

    async deleteFile(location) {
        if (!this.initialized) await this.initialize();
        return await this.storage.delete(location);
    }

    async getFileStream(location) {
        if (!this.initialized) await this.initialize();
        return await this.storage.getStream(location);
    }
}

const storageService = new StorageService();
export default storageService;

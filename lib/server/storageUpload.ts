import {
  BlobSASPermissions,
  BlobServiceClient,
  StorageSharedKeyCredential,
  generateBlobSASQueryParameters,
} from "@azure/storage-blob";
import { randomUUID } from "crypto";

interface UploadPdfInput {
  fileBuffer: Buffer;
  fileName: string;
  contentType: string;
}

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function sanitizeFileName(fileName: string): string {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function uploadPdfToStorage({
  fileBuffer,
  fileName,
  contentType,
}: UploadPdfInput): Promise<string> {
  const connectionString = getRequiredEnv("AZURE_STORAGE_CONNECTION_STRING");
  const containerName = getRequiredEnv("AZURE_STORAGE_CONTAINER_NAME");
  const accountName = getRequiredEnv("AZURE_STORAGE_ACCOUNT_NAME");
  const accountKey = getRequiredEnv("AZURE_STORAGE_ACCOUNT_KEY");

  const blobServiceClient =
    BlobServiceClient.fromConnectionString(connectionString);
  const containerClient = blobServiceClient.getContainerClient(containerName);

  await containerClient.createIfNotExists();

  const blobName = `${Date.now()}-${randomUUID()}-${sanitizeFileName(fileName)}`;
  const blobClient = containerClient.getBlockBlobClient(blobName);

  await blobClient.uploadData(fileBuffer, {
    blobHTTPHeaders: {
      blobContentType: contentType,
    },
  });

  const sharedKeyCredential = new StorageSharedKeyCredential(
    accountName,
    accountKey,
  );
  const sasToken = generateBlobSASQueryParameters(
    {
      containerName,
      blobName,
      startsOn: new Date(Date.now() - 5 * 60 * 1000),
      expiresOn: new Date(Date.now() + 60 * 60 * 1000),
      permissions: BlobSASPermissions.parse("r"),
    },
    sharedKeyCredential,
  ).toString();

  return `${blobClient.url}?${sasToken}`;
}

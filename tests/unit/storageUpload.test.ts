import { uploadPdfToStorage } from "@/lib/server/storageUpload";
import {
  BlobSASPermissions,
  BlobServiceClient,
  StorageSharedKeyCredential,
  generateBlobSASQueryParameters,
} from "@azure/storage-blob";

const uploadDataMock = jest.fn().mockResolvedValue(undefined);
const createIfNotExistsMock = jest.fn().mockResolvedValue(undefined);
const getBlockBlobClientMock = jest.fn(() => ({
  url: "https://account.blob.core.windows.net/container/blob-name",
  uploadData: uploadDataMock,
}));
const getContainerClientMock = jest.fn(() => ({
  createIfNotExists: createIfNotExistsMock,
  getBlockBlobClient: getBlockBlobClientMock,
}));

jest.mock("@azure/storage-blob", () => ({
  BlobServiceClient: {
    fromConnectionString: jest.fn(() => ({
      getContainerClient: getContainerClientMock,
    })),
  },
  StorageSharedKeyCredential: jest.fn(),
  BlobSASPermissions: {
    parse: jest.fn(() => "r"),
  },
  generateBlobSASQueryParameters: jest.fn(() => ({
    toString: () => "sig=mocked",
  })),
}));

describe("uploadPdfToStorage", () => {
  const originalEnv = {
    connectionString: process.env.AZURE_STORAGE_CONNECTION_STRING,
    container: process.env.AZURE_STORAGE_CONTAINER_NAME,
    accountName: process.env.AZURE_STORAGE_ACCOUNT_NAME,
    accountKey: process.env.AZURE_STORAGE_ACCOUNT_KEY,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.AZURE_STORAGE_CONNECTION_STRING = "UseDevelopmentStorage=true;";
    process.env.AZURE_STORAGE_CONTAINER_NAME = "documents";
    process.env.AZURE_STORAGE_ACCOUNT_NAME = "account";
    process.env.AZURE_STORAGE_ACCOUNT_KEY = "key";
  });

  afterAll(() => {
    process.env.AZURE_STORAGE_CONNECTION_STRING = originalEnv.connectionString;
    process.env.AZURE_STORAGE_CONTAINER_NAME = originalEnv.container;
    process.env.AZURE_STORAGE_ACCOUNT_NAME = originalEnv.accountName;
    process.env.AZURE_STORAGE_ACCOUNT_KEY = originalEnv.accountKey;
  });

  it("uploads file and returns SAS URL", async () => {
    const result = await uploadPdfToStorage({
      fileBuffer: Buffer.from("%PDF-1.4"),
      fileName: "sample.pdf",
      contentType: "application/pdf",
    });

    expect(BlobServiceClient.fromConnectionString).toHaveBeenCalledWith(
      "UseDevelopmentStorage=true;",
    );
    expect(getContainerClientMock).toHaveBeenCalledWith("documents");
    expect(createIfNotExistsMock).toHaveBeenCalledTimes(1);
    expect(uploadDataMock).toHaveBeenCalledTimes(1);
    expect(StorageSharedKeyCredential).toHaveBeenCalledWith("account", "key");
    expect(BlobSASPermissions.parse).toHaveBeenCalledWith("r");
    expect(generateBlobSASQueryParameters).toHaveBeenCalledTimes(1);
    expect(result).toBe(
      "https://account.blob.core.windows.net/container/blob-name?sig=mocked",
    );
  });

  it("throws when required env var is missing", async () => {
    delete process.env.AZURE_STORAGE_CONNECTION_STRING;

    await expect(
      uploadPdfToStorage({
        fileBuffer: Buffer.from("%PDF-1.4"),
        fileName: "sample.pdf",
        contentType: "application/pdf",
      }),
    ).rejects.toThrow(
      "Missing required environment variable: AZURE_STORAGE_CONNECTION_STRING",
    );
  });
});

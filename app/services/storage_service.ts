import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import env from '#start/env'

type UploadParams = {
  path: string
  body: Buffer
  contentType: string
}

const s3Client = new S3Client({
  region: env.get('AWS_DEFAULT_REGION'),
  endpoint: env.get('AWS_ENDPOINT_URL'),
  credentials: {
    accessKeyId: env.get('AWS_ACCESS_KEY_ID'),
    secretAccessKey: env.get('AWS_SECRET_ACCESS_KEY'),
  },
  forcePathStyle: true,
})

export class StorageService {
  private static bucketName = env.get('AWS_S3_BUCKET_NAME')

  public static async upload(params: UploadParams) {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: params.path,
        Body: params.body,
        ContentType: params.contentType,
      })
    )

    return params.path
  }

  public static async getTemporaryUrl(path: string) {
    return getSignedUrl(
      s3Client,
      new GetObjectCommand({
        Bucket: this.bucketName,
        Key: path,
      }),
      { expiresIn: 60 * 10 }
    )
  }

  public static async delete(path: string) {
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: path,
      })
    )
  }
}

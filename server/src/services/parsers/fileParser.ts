import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { AppError } from '../../utils/errors';

export async function extractTextFromBuffer(
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  try {
    if (mimeType === 'application/pdf') {
      const data = await pdfParse(buffer);
      return data.text.trim();
    }

    if (
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimeType === 'application/msword'
    ) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value.trim();
    }

    if (mimeType === 'text/plain') {
      return buffer.toString('utf-8').trim();
    }

    throw new AppError('Unsupported file type for text extraction', 400);
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('Failed to extract text from file. The file may be corrupted or password-protected.', 400);
  }
}

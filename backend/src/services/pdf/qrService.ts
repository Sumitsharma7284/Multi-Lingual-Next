import QRCode from 'qrcode';

export const generateQRCodeDataURL = async (text: string): Promise<string> => {
  try {
    return await QRCode.toDataURL(text, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 200,
      color: {
        dark: '#1e293b',
        light: '#ffffff'
      }
    });
  } catch (err: any) {
    console.error('[QRCode Error]:', err.message);
    return '';
  }
};

export const generateQRCodeBuffer = async (text: string): Promise<Buffer> => {
  return await QRCode.toBuffer(text, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 200
  });
};

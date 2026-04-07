export const certificatePaymentSuccessContent = (
  userName: string,
  certificateName: string,
  trainingPdfUrls: { url: string; name: string; uploadedAt: Date }[],
) => {
  return `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Sertifika Ödeme Başarılı</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background-color: #4CAF50;
                color: white;
                padding: 20px;
                text-align: center;
                border-radius: 5px 5px 0 0;
            }
            .content {
                background-color: #f9f9f9;
                padding: 30px;
                border: 1px solid #ddd;
            }
            .footer {
                background-color: #333;
                color: white;
                padding: 15px;
                text-align: center;
                border-radius: 0 0 5px 5px;
            }
            .button {
                display: inline-block;
                background-color: #4CAF50;
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 5px;
                margin: 20px 0;
                font-weight: bold;
            }
            .success-icon {
                font-size: 48px;
                color: #4CAF50;
                text-align: center;
                margin: 20px 0;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🎉 Ödemeniz Başarıyla Tamamlandı!</h1>
        </div>
        
        <div class="content">
            <div class="success-icon">✅</div>
            
            <h2>Merhaba ${userName},</h2>
            
            <p>
                <strong>${certificateName}</strong> sertifikası için yaptığınız ödeme başarıyla tamamlanmıştır.
            </p>
            
            <p>
                Sertifika eğitim materyallerinize aşağıdaki bağlantılardan ulaşabilirsiniz:
            </p>
            
            <div style="text-align: center;">
                ${trainingPdfUrls
                  .map(
                    (pdf) => `
                    <a href="https://kik-is-arayan-zeta.vercel.app/${pdf.url}" class="button" target="_blank" style="display: block; margin: 10px 0;">
                        📖 ${pdf.name}
                    </a>
                `,
                  )
                  .join('')}
            </div>
            
            <p>
                <strong>Önemli Notlar:</strong>
            </p>
            <ul>
                <li>Eğitim materyallerinizi güvenli bir yere kaydetmenizi öneririz</li>
                <li>Sertifika süreciniz hakkında sorularınız için bizimle iletişime geçebilirsiniz</li>
                <li>Bu e-postayı saklayınız, ileride referans olarak kullanabilirsiniz</li>
            </ul>
            
            <p>
                Eğitimlerinizde başarılar dileriz!
            </p>
            
            <p>
                Saygılarımızla,<br>
                <strong>KIK Ekibi</strong>
            </p>
        </div>
        
        <div class="footer">
            <p>Bu e-posta otomatik olarak gönderilmiştir. Lütfen yanıtlamayınız.</p>
        </div>
    </body>
    </html>
  `;
};

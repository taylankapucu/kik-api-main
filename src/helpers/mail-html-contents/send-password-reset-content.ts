export const sendPasswordResetContent = (
  fullName: string,
  resetLink: string,
): string => {
  return `<!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Şifre Sıfırlama</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          margin: 0;
          padding: 0;
          background: linear-gradient(135deg, #f1f9ff 0%, #ffffff 50%, #f1f9ff 100%);
          min-height: 100vh;
        }
        
        .container {
          max-width: 600px;
          margin: 40px auto;
          padding: 0;
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(148, 163, 184, 0.1);
          border: 1px solid rgba(226, 232, 240, 0.5);
          overflow: hidden;
        }
        
        .header {
          text-align: center;
          padding: 40px 20px 30px;
          background: linear-gradient(135deg, #dbeafe 0%, #f0f9ff 100%);
          border-bottom: 1px solid rgba(59, 130, 246, 0.1);
          position: relative;
        }
        
        .header::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #3b82f6 0%, #6366f1 100%);
        }
        
        .header .logo {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 64px;
          height: 64px;
          background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
          border-radius: 16px;
          margin-bottom: 20px;
          box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.3);
          background-image: url('https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=768,h=768,fit=crop,trim=0;0;0;0/m7V30yG227UlMOMx/kadegk-mP4OKLLz08tbRZk9.png');
          background-size: 40px 40px;
          background-repeat: no-repeat;
          background-position: center;
        }
        
        .header h1 {
          background: linear-gradient(135deg, #1e293b 0%, #3b82f6 50%, #1e293b 100%);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0;
          font-size: 28px;
          font-weight: 700;
          letter-spacing: -0.025em;
        }
        
        .header p {
          color: #64748b;
          margin: 8px 0 0;
          font-size: 16px;
        }
        
        .content {
          padding: 40px 32px;
          color: #334155;
        }
        
        .greeting {
          font-size: 18px;
          color: #1e293b;
          margin-bottom: 24px;
          font-weight: 600;
        }
        
        .message {
          font-size: 16px;
          color: #475569;
          line-height: 1.7;
          margin-bottom: 32px;
        }
        
        .button-container {
          text-align: center;
          margin: 32px 0;
        }
        
        .button {
          display: inline-block;
          padding: 16px 32px;
          background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
          color: white;
          text-decoration: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 16px;
          box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.3), 0 8px 10px -6px rgba(59, 130, 246, 0.2);
          transition: all 0.3s ease;
          letter-spacing: 0.025em;
        }
        
        .button:hover {
          background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
          box-shadow: 0 20px 40px -10px rgba(59, 130, 246, 0.4), 0 8px 16px -8px rgba(59, 130, 246, 0.3);
          transform: translateY(-2px);
        }
        
        .warning {
          background: linear-gradient(135deg, #fef3c7 0%, #fef9e7 100%);
          border: 1px solid #fbbf24;
          border-radius: 16px;
          padding: 20px;
          margin: 32px 0;
          position: relative;
          overflow: hidden;
        }
        
        .warning::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(180deg, #f59e0b 0%, #d97706 100%);
        }
        
        .warning .icon {
          display: inline-block;
          width: 20px;
          height: 20px;
          background: #f59e0b;
          border-radius: 50%;
          margin-right: 8px;
          vertical-align: middle;
          position: relative;
        }
        
        .warning .icon::after {
          content: '!';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          color: white;
          font-weight: bold;
          font-size: 12px;
        }
        
        .warning-title {
          color: #92400e;
          font-weight: 600;
          margin-bottom: 8px;
          font-size: 14px;
        }
        
        .warning-text {
          color: #a16207;
          font-size: 14px;
          line-height: 1.6;
          margin: 0;
        }
        
        .footer {
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          text-align: center;
          padding: 32px 20px;
          border-top: 1px solid rgba(148, 163, 184, 0.2);
        }
        
        .footer p {
          color: #64748b;
          font-size: 13px;
          margin: 8px 0;
          line-height: 1.5;
        }
        
        .footer .copyright {
          font-weight: 600;
          background: linear-gradient(135deg, #64748b 0%, #475569 100%);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        .alternative-link {
          background: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          padding: 20px;
          margin: 24px 0;
          font-size: 13px;
          color: #475569;
          line-height: 1.6;
        }
        
        .alternative-link .link-text {
          word-break: break-all;
          color: #3b82f6;
          text-decoration: underline;
          font-family: 'Courier New', monospace;
        }
        
        @media only screen and (max-width: 600px) {
          .container {
            margin: 20px 10px;
            border-radius: 20px;
          }
          
          .content {
            padding: 32px 24px;
          }
          
          .header {
            padding: 32px 20px 24px;
          }
          
          .header h1 {
            font-size: 24px;
          }
          
          .button {
            display: block;
            width: 100%;
            box-sizing: border-box;
          }
          
          .alternative-link {
            padding: 16px;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo"></div>
          <h1>Şifre Sıfırlama</h1>
          <p>Hesap güvenliğiniz bizim önceliğimiz</p>
        </div>
        
        <div class="content">
          <div class="greeting">Merhaba ${fullName},</div>
          
          <div class="message">
            Hesabınız için bir şifre sıfırlama talebinde bulundunuz. Güvenliğiniz için, şifrenizi güvenli bir şekilde yenileyebilmeniz için özel bir bağlantı oluşturduk.
          </div>
          
          <div class="button-container">
            <a href="${resetLink}" class="button">Şifremi Güvenle Sıfırla</a>
          </div>
          
          <div class="warning">
            <div class="warning-title">
              <span class="icon"></span>
              Güvenlik Bilgisi
            </div>
            <p class="warning-text">
              <strong>Bu bağlantı sadece 1 saat boyunca geçerlidir</strong> ve sadece bir kez kullanılabilir. 
              Eğer bu şifre sıfırlama talebini siz yapmadıysanız, bu e-postayı güvenle göz ardı edebilirsiniz. 
              Hesabınız güvende kalacaktır.
            </p>
          </div>
          
          <div class="alternative-link">
            <strong>Butona tıklayamıyor musunuz?</strong><br>
            Aşağıdaki bağlantıyı kopyalayıp tarayıcınızın adres çubuğuna yapıştırın:<br>
            <span class="link-text">${resetLink}</span>
          </div>
        </div>
        
        <div class="footer">
          <p>Bu otomatik bir e-postadır, lütfen yanıtlamayınız.</p>
          <p>Sorularınız için destek ekibimizle iletişime geçebilirsiniz.</p>
          <p class="copyright">&copy; ${new Date().getFullYear()} Kiktr. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </body>
    </html>`;
};

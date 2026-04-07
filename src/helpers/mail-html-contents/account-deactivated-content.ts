export interface AccountDeactivatedData {
  fullName: string;
  email: string;
  adminPanelUrl?: string;
}

export const accountDeactivatedContent = (
  data: AccountDeactivatedData,
): string => {
  return `<!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Hesap Durumu Güncellemesi</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          margin: 0;
          padding: 0;
          background: linear-gradient(135deg, #fff7ed 0%, #ffffff 50%, #fff7ed 100%);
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
          background: linear-gradient(135deg, #fef3c7 0%, #fefbf3 100%);
          border-bottom: 1px solid rgba(245, 158, 11, 0.1);
          position: relative;
        }
        
        .header::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #f59e0b 0%, #d97706 100%);
        }
        
        .header .logo {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 64px;
          height: 64px;
          border-radius: 16px;
          margin-bottom: 20px;
          background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
          background-image: url('https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=768,h=768,fit=crop,trim=0;0;0;0/m7V30yG227UlMOMx/kadegk-mP4OKLLz08tbRZk9.png');
          background-size: 40px 40px;
          background-repeat: no-repeat;
          background-position: center;
        }
        
        .header .icon {
          font-size: 32px;
          margin-bottom: 16px;
        }
        
        .header h1 {
          background: linear-gradient(135deg, #1e293b 0%, #f59e0b 50%, #1e293b 100%);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0;
          font-size: 28px;
          font-weight: 700;
          letter-spacing: -0.025em;
        }
        
        .header p {
          color: #a16207;
          margin: 8px 0 0;
          font-size: 16px;
          font-weight: 500;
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
        
        .warning-info {
          background: linear-gradient(135deg, #fef3c7 0%, #fef9e7 100%);
          border: 1px solid #fbbf24;
          border-radius: 16px;
          padding: 24px;
          margin: 24px 0;
          position: relative;
          overflow: hidden;
        }
        
        .warning-info::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(180deg, #f59e0b 0%, #d97706 100%);
        }
        
        .warning-info-header {
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .warning-info h3 {
          margin: 0;
          color: #a16207;
          font-size: 18px;
          font-weight: 600;
        }
        
        .warning-icon {
          font-size: 24px;
          color: #f59e0b;
        }
        
        .warning-text {
          color: #92400e;
          font-size: 15px;
          line-height: 1.6;
          margin: 0;
        }
        
        .status-info {
          background: linear-gradient(135deg, #fee2e2 0%, #fef2f2 100%);
          border: 1px solid #fca5a5;
          border-radius: 16px;
          padding: 24px;
          margin: 24px 0;
          position: relative;
          overflow: hidden;
        }
        
        .status-info::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(180deg, #ef4444 0%, #dc2626 100%);
        }
        
        .status-info-header {
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        
        .status-info h3 {
          margin: 0;
          color: #b91c1c;
          font-size: 18px;
          font-weight: 600;
        }
        
        .status-icon {
          font-size: 24px;
          color: #ef4444;
        }
        
        .status-text {
          color: #991b1b;
          font-size: 15px;
          line-height: 1.6;
          margin: 0;
        }
        
        .solution-section {
          background: linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%);
          border: 1px solid #86efac;
          border-radius: 16px;
          padding: 24px;
          margin: 32px 0;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        
        .solution-section::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(180deg, #10b981 0%, #059669 100%);
        }
        
        .solution-header {
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }
        
        .solution-icon {
          font-size: 24px;
          color: #10b981;
        }
        
        .solution-title {
          color: #065f46;
          font-size: 18px;
          font-weight: 600;
          margin: 0;
        }
        
        .solution-text {
          color: #047857;
          font-size: 16px;
          margin-bottom: 20px;
          font-weight: 500;
        }
        
        .cta-button {
          display: inline-block;
          padding: 14px 28px;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          text-decoration: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 16px;
          box-shadow: 0 10px 25px -5px rgba(16, 185, 129, 0.3);
          transition: all 0.3s ease;
          letter-spacing: 0.025em;
        }
        
        .cta-button:hover {
          background: linear-gradient(135deg, #059669 0%, #047857 100%);
          box-shadow: 0 20px 40px -10px rgba(16, 185, 129, 0.4);
          transform: translateY(-2px);
        }
        
        .info-section {
          background: linear-gradient(135deg, #f0f9ff 0%, #f8fafc 100%);
          border: 1px solid #bfdbfe;
          border-radius: 16px;
          padding: 20px;
          margin: 32px 0;
          position: relative;
          overflow: hidden;
        }
        
        .info-section::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(180deg, #3b82f6 0%, #1e40af 100%);
        }
        
        .info-text {
          color: #1e40af;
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
          
          .warning-info, .status-info, .solution-section, .info-section {
            padding: 20px;
          }
          
          .warning-info-header, .status-info-header, .solution-header {
            flex-direction: column;
            text-align: center;
            gap: 8px;
          }
          
          .cta-button {
            display: block;
            width: 100%;
            box-sizing: border-box;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo"></div>
          <div class="icon">⚠️</div>
          <h1>Hesap Durumu Güncellemesi</h1>
          <p>Müsaitlik durumu hakkında bilgilendirme</p>
        </div>
        
        <div class="content">
          <div class="greeting">Sayın ${data.fullName},</div>
          
          <div class="message">
            Kik platformundaki hesabınızla ilgili önemli bir güncelleme bulunmaktadır. 
            Aşağıdaki bilgileri dikkatli bir şekilde incelemenizi rica ederiz.
          </div>
          
          <div class="warning-info">
            <div class="warning-info-header">
              <span class="warning-icon">🕐</span>
              <h3>Yanıt Bekleme Süresi Doldu</h3>
            </div>
            <p class="warning-text">
              Geçtiğimiz hafta size gönderdiğimiz müsaitlik durumu güncelleme mesajına yanıt alamadık. 
              Hem WhatsApp mesajımızdan hem de admin panel üzerinden herhangi bir güncelleme yapılmadı.
            </p>
          </div>
          
          <div class="status-info">
            <div class="status-info-header">
              <span class="status-icon">🔴</span>
              <h3>Hesap Durumu: Müsait Değil</h3>
            </div>
            <p class="status-text">
              Bir hafta içinde müsaitlik durumunuzu belirtmediğiniz için hesabınız otomatik olarak 
              <strong>"müsait değil"</strong> durumuna çekilmiştir. Bu durumda profiliniz iş verenlere görünmeyecektir.
            </p>
          </div>
          
          <div class="solution-section">
            <div class="solution-header">
              <span class="solution-icon">✅</span>
              <h3 class="solution-title">Çözüm Çok Basit!</h3>
            </div>
            <div class="solution-text">
              Endişelenmeyin! İstediğiniz zaman admin panel üzerinden müsaitlik durumunuzu güncelleyebilir 
              ve hesabınızı tekrar aktif hale getirebilirsiniz.
            </div>
            ${
              data.adminPanelUrl
                ? `<a href="${data.adminPanelUrl}" class="cta-button">Admin Panele Git</a>`
                : `<a href="https://kiktr.com/is-arayanlar" class="cta-button">Admin Panele Git</a>`
            }
          </div>
          
          <div class="info-section">
            <div class="info-text">
              <strong>Hatırlatma:</strong> Gelecekte bu durumlarla karşılaşmamak için haftalık müsaitlik 
              güncellemelerimizi takip etmenizi ve zamanında yanıt vermenizi öneriyoruz. Bu sayede 
              hesabınız sürekli aktif kalacak ve iş fırsatlarını kaçırmayacaksınız.
            </div>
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

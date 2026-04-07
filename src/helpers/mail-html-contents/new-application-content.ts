export interface NewApplicationData {
  employerName: string;
  jobTitle: string;
  jobId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone?: string;
  applicantCity?: string[];
}

export const newApplicationContent = (data: NewApplicationData): string => {
  return `<!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Yeni İş Başvurusu</title>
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
          border-radius: 16px;
          margin-bottom: 20px;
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
        
        .job-info {
          background: linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%);
          border: 1px solid #a7f3d0;
          border-radius: 16px;
          padding: 24px;
          margin: 24px 0;
          position: relative;
          overflow: hidden;
        }
        
        .job-info::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(180deg, #10b981 0%, #059669 100%);
        }
        
        .job-info-header {
          margin-bottom: 16px;
        }
        
        .job-info h3 {
          margin: 0;
          color: #065f46;
          font-size: 18px;
          font-weight: 600;
        }
        
        .job-title {
          font-size: 20px;
          font-weight: 700;
          color: #047857;
          background: linear-gradient(135deg, #047857 0%, #065f46 100%);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0;
          letter-spacing: -0.025em;
        }
        
        .applicant-info {
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border: 1px solid #cbd5e1;
          border-radius: 16px;
          padding: 24px;
          margin: 24px 0;
          position: relative;
          overflow: hidden;
        }
        
        .applicant-info::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(180deg, #3b82f6 0%, #1e40af 100%);
        }
        
        .applicant-info-header {
          margin-bottom: 20px;
        }
        
        .applicant-info h3 {
          margin: 0;
          color: #1e40af;
          font-size: 18px;
          font-weight: 600;
        }
        
        .info-row {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          margin: 12px 0;
          padding: 8px 0;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }
        
        .info-row:last-child {
          border-bottom: none;
        }
        
        .info-label {
          display:block;
          font-weight: 600;
          min-width: 100px;
          color: #475569;
          font-size: 14px;
          margin-right: 5px;
        }
        
        .info-value {
          display:block;
          color: #1e293b;
          font-size: 15px;
          font-weight: 500;
          flex: 1;
        }
        
        .cta-section {
          background: linear-gradient(135deg, #ede9fe 0%, #f3f4f6 100%);
          border: 1px solid #c4b5fd;
          border-radius: 16px;
          padding: 24px;
          margin: 32px 0;
          text-align: center;
        }
        
        .cta-text {
          color: #4c1d95;
          font-size: 16px;
          margin-bottom: 20px;
          font-weight: 500;
        }
        
        .cta-button {
          display: inline-block;
          padding: 14px 28px;
          background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
          color: white;
          text-decoration: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 16px;
          box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.3);
          transition: all 0.3s ease;
          letter-spacing: 0.025em;
        }
        
        .cta-button:hover {
          background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
          box-shadow: 0 20px 40px -10px rgba(59, 130, 246, 0.4);
          transform: translateY(-2px);
        }
        
        .notification-info {
          background: linear-gradient(135deg, #fef3c7 0%, #fef9e7 100%);
          border: 1px solid #fbbf24;
          border-radius: 16px;
          padding: 20px;
          margin: 32px 0;
          position: relative;
          overflow: hidden;
        }
        
        .notification-info::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(180deg, #f59e0b 0%, #d97706 100%);
        }
        
        .notification-info .notification-text {
          color: #a16207;
          font-size: 14px;
          line-height: 1.6;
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
          
          .job-info, .applicant-info, .cta-section, .notification-info {
            padding: 20px;
          }
          
          .info-row {
            flex-direction: column;
          }
          
          .info-label {
            min-width: auto;
            margin-bottom: 4px;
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
          <h1>Yeni İş Başvurusu</h1>
          <p>Adayınız hazır, değerlendirme zamanı!</p>
        </div>
        
        <div class="content">
          <div class="greeting">Merhaba ${data.employerName},</div>
          
          <div class="message">
            Harika haberleriniz var! Yayınladığınız iş ilanına yeni bir başvuru aldınız. 
            Potansiyel adayınızın bilgilerini aşağıda inceleyebilirsiniz.
          </div>
          
          <div class="job-info">
            <div class="job-info-header">
              <h3>İş İlanı</h3>
            </div>
            <p class="job-title">${data.jobTitle}</p>
          </div>
          
          <div class="applicant-info">
            <div class="applicant-info-header">
              <h3>Başvuran Bilgileri</h3>
            </div>
            
            <div class="info-row">
              <span class="info-label">Ad Soyad: </span>
              <span class="info-value">${data.applicantName}</span>
            </div>
            
            <div class="info-row">
              <span class="info-label">E-posta: </span>
              <span class="info-value">${data.applicantEmail}</span>
            </div>
            
            ${
              data.applicantPhone
                ? `
            <div class="info-row">
              <span class="info-label">Telefon: </span>
              <span class="info-value">${data.applicantPhone}</span>
            </div>
            `
                : ''
            }
            
            ${
              data.applicantCity
                ? `
            <div class="info-row">
              <span class="info-label">Şehir: </span>
              <span class="info-value">${data.applicantCity.join(', ')}</span>
            </div>
            `
                : ''
            }
          </div>
          
          <div class="cta-section">
            <div class="cta-text">
              Başvuran adayın detaylarını incelemek ve değerlendirme sürecini başlatmak için sisteme giriş yapın.
            </div>
            <a href="https://is-veren.kiktr.com/applications/${data.jobId}" class="cta-button">Başvuruyu İncele</a>
          </div>
          
          <div class="notification-info">
            <div class="notification-text">
              <strong>Bilgilendirme:</strong> Bu tür e-postaları almak istemiyorsanız, 
              hesap ayarlarınızdan bildirim tercihlerinizi dilediğiniz gibi özelleştirebilirsiniz.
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

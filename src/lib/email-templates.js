export function tplWelcome(name) {
    const home = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    return `
      <div style="font-family:Inter,system-ui;max-width:600px;margin:auto">
        <h2 style="color:#166534">Welcome to BloomBuddy, ${name}!</h2>
        <p>Thanks for joining. Explore plants, subscriptions, and more.</p>
        <a href="${home}" style="display:inline-block;padding:10px 16px;background:#16a34a;color:#fff;border-radius:12px;text-decoration:none">Start exploring</a>
      </div>
    `;
  }
  
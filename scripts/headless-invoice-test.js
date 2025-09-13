const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox','--disable-setuid-sandbox'], headless: true });
  const page = await browser.newPage();
  const base = 'http://localhost:5176';

  try {
    // go to root to ensure server is up
    await page.goto(base, { waitUntil: 'networkidle2', timeout: 15000 });

    // inject test data into localStorage
    await page.evaluate(() => {
      const cliente = { id: 'c-1', name: 'Juan Perez', email: 'juan@ejemplo.com', phone: '809-555-0101', address: 'Av. Principal 123', rnc: '001234567' };
  try { if (window.ordersService && typeof window.ordersService.replaceOrders === 'function') { /* noop */ } } catch(e){}
      localStorage.setItem('clientes', JSON.stringify([cliente]));

      const orden = {
        id: 'o-1',
        orderCode: 'ORD-1001',
        orderNumber: '1001',
        clientId: 'c-1',
        clientName: 'Juan Perez',
        clientRnc: '001234567',
        phone: '809-555-0101',
        address: 'Av. Principal 123',
        products: [
          { productType: 'Camisa', description: 'Camisa azul, algodón', qty: 2, unitPrice: 500.00 },
          { productType: 'Pantalón', description: 'Pantalón negro, jean', qty: 1, unitPrice: 800.00 }
        ],
        payments: [],
        total: 1800,
        date: new Date().toISOString(),
        status: 'Pendiente'
      };
      try {
        if (window.ordersService && typeof window.ordersService.replaceOrders === 'function') {
          // some builds may attach module to window for testing
          window.ordersService.replaceOrders([orden]);
        } else {
          localStorage.setItem('ordenes', JSON.stringify([orden]));
        }
      } catch (e) { localStorage.setItem('ordenes', JSON.stringify([orden])); }
    });

    // navigate to create invoice with orderNumber
    await page.goto(`${base}/invoices/create?orderNumber=1001`, { waitUntil: 'networkidle2', timeout: 15000 });

    // wait for client name field and items table
    await page.waitForSelector('#ClientName', { timeout: 10000 });
    await page.waitForSelector('#tab_logic', { timeout: 10000 });

    // screenshot the create form
    const out1 = 'tmp-invoice-create.png';
    await page.screenshot({ path: out1, fullPage: true });

    // check SavePayment checkbox to persist payment back to order if desired
    try { await page.click('#SavePayment'); } catch (e) { /* continue */ }

    // set a payment amount if field exists
    try { await page.evaluate(() => { const el = document.querySelector('input[type=number][value]'); /* noop */ }); } catch (e) { /* noop */ }

    // click save button (btn-success)
    await page.click('button.btn-success');

    // wait for navigation to invoice view (or URL change)
    await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 10000 }).catch(() => {});

    const out2 = 'tmp-invoice-view.png';
    await page.screenshot({ path: out2, fullPage: true });

    console.log('OK: screenshots saved', out1, out2);
    await browser.close();
    process.exit(0);
  } catch (err) {
    console.error('ERROR during headless test', err);
    await browser.close();
    process.exit(1);
  }
})();

const https = require('https');
const fs = require('fs');
const next = require('next');

const app = next({ dev: true });
const handle = app.getRequestHandler();

const httpsOptions = {
  key: fs.readFileSync('./cert.key'),
  cert: fs.readFileSync('./cert.crt'),
};

app.prepare().then(() => {
  https
    .createServer(httpsOptions, (req, res) => handle(req, res))
    .listen(3001, '0.0.0.0', () => {
      console.log('Frontend running on https://10.179.113.101:3001');
    });
});

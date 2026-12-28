import { createConnection, createServer } from 'node:net';

createServer((client) => {
  const alma = createConnection(Number(process.env.ALMA_PORT), '127.0.0.1');
  client.on('error', () => alma.destroy());
  alma.on('error', () => client.destroy());
  client.on('close', () => alma.destroy());
  alma.on('close', () => client.destroy());
  client.pipe(alma).pipe(client);
}).listen(23002, '0.0.0.0');

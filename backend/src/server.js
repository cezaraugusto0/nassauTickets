import { app } from './app.js';
import { config } from './config.js';
import { descartarSenhasPendentes } from './services/senhas.js';

app.listen(config.porta, () => {
  console.log(`nassauTickets API em http://localhost:${config.porta}`);
});

// A cada minuto, descarta senhas que ficaram na fila após o fim do expediente (ou de dias anteriores).
async function rotinaDeDescarte() {
  try {
    const n = await descartarSenhasPendentes();
    if (n) console.log(`[expediente] ${n} senha(s) descartada(s).`);
  } catch (e) {
    console.error('[expediente] falha ao descartar senhas:', e.code ?? e.message);
  }
}
rotinaDeDescarte();
setInterval(rotinaDeDescarte, 60_000);

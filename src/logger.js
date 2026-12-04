import { AsyncLocalStorage } from 'node:async_hooks';

export const contexto = new AsyncLocalStorage();

export function criarLogger(camada) {
  return (evento, detalhes = {}, nivel = 'info') => {
    const registro = {
      data: new Date().toISOString(),
      nivel,
      camada,
      evento,
      requisicaoId: contexto.getStore(),
      ...detalhes,
    };
    const saida = nivel === 'info' ? process.stdout : process.stderr;
    saida.write(JSON.stringify(registro) + '\n');
  };
}

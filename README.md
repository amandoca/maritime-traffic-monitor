# Monitor de Tráfego Marítimo

Mapa em tempo real das embarcações na região do Porto de Santos, com dados AIS
(o sinal de posição que os navios transmitem).

Projeto de estudo de **mapas web, dados em tempo real e performance de renderização**
com React e TypeScript.

## Stack

- React 19 + TypeScript + Vite
- MapLibre GL (mapa vetorial em WebGL) com mapa base do OpenFreeMap
- Tailwind CSS
- Vitest + Testing Library
- Node + `ws` para o proxy do AIS

## Como rodar

```bash
npm install
npm run dev
```

Por padrão o projeto usa o **simulador**, então funciona sem nenhuma configuração.

### Dados reais (aisstream.io)

1. Crie uma chave gratuita em [aisstream.io](https://aisstream.io).
2. Copie `.env.example` para `.env`, preencha `AISSTREAM_API_KEY` e troque `VITE_DATA_SOURCE` para `live`.
3. Em um terminal, rode o proxy: `npm run proxy`
4. Em outro terminal, rode o front: `npm run dev`

## Scripts

| Script | O que faz |
| --- | --- |
| `npm run dev` | Inicia o front-end |
| `npm run proxy` | Inicia o proxy do AIS (dados reais) |
| `npm test` | Roda os testes |
| `npm run lint` | Análise estática |
| `npm run build` | Build de produção |

## Decisões técnicas

**Navios desenhados em uma camada WebGL, não em elementos HTML.**
Cada navio é um ponto em uma única fonte GeoJSON, desenhado pela GPU em uma camada
de símbolos. Mover os navios é só trocar os dados com `setData`, sem criar nem
remover elementos da página. Um único ícone de seta, registrado como SDF, é pintado
na cor de cada categoria e girado pela proa do navio.

**Mensagens fora do React, tela atualizada em lote.**
As mensagens AIS chegam muitas vezes por segundo. Elas vão para um `VesselStore`
(um `Map` comum, fora do estado do React), e a tela lê um retrato desse store uma
vez por segundo, só quando algo mudou. Centenas de mensagens viram no máximo uma
renderização por segundo.

**Proxy para a chave da API.**
O navegador não fala direto com o aisstream.io: a chave ficaria exposta no
front-end e o serviço não aceita conexões vindas do browser. O proxy em
`server/ais-proxy.ts` abre uma conexão com o serviço e repassa as mensagens.

**Fonte de dados plugável.**
Simulador e AIS real implementam a mesma interface (`VesselSource`). O simulador
permite desenvolver sem chave e fazer testes de carga: basta mudar
`VITE_SIMULATOR_VESSELS` para 2.000, 5.000 etc.

**Dados AIS tratados com cuidado.**
O parser ignora os valores de "não disponível" do AIS (proa 511, latitude 91,
longitude 181), limpa os nomes preenchidos com `@` e descarta mensagens atrasadas
que chegam fora de ordem.

## Estrutura

```
src/
  features/
    vessels/      dados: tipos, parser AIS, store, fontes (simulador e AIS) e hook
    map/          mapa: componente MapLibre, camada e ícone
  components/     barra de status e legenda
server/           proxy WebSocket do aisstream.io
```

## Próximos passos

- [ ] Painel com detalhes ao clicar no navio e filtros por tipo
- [ ] Alertas de entrada e saída da área do porto
- [ ] Playback: rever o trajeto das últimas horas
- [ ] Medição de performance com milhares de navios, com antes e depois documentados
- [ ] Testes E2E com Playwright e CI no GitHub Actions

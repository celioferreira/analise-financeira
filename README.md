# Análise Financeira · versão 1.4.6

Calculadora FII × CDB em português brasileiro. Aplicativo estático, sem login, sem dependências externas, servidor de processamento ou banco de dados. Os valores digitados ficam no armazenamento local do navegador, quando disponível; não são enviados a servidores nem sincronizados entre dispositivos.

## 1. Experimente antes de publicar

1. Extraia todos os arquivos ZIP em uma pasta.
2. Abra o arquivo `index.html` no Chrome ou Edge. Os cálculos funcionam localmente. O modo PWA (instalação e cache offline) exige HTTPS ou localhost.
3. Preencha cotação, dividendo mensal, CDI, percentual do CDI e margem adicional. O preço-alvo é atualizado imediatamente.
4. Opcionalmente, abra “Simular redução dos dividendos” e ajuste o cenário.

A configuração inicial usa os dados da conversa: GARE11, cotação R$ 8,15, dividendo R$ 0,083, CDI 13,65% (premissa manual, não dado ao vivo), CDB 100% e margem de 1 ponto percentual. Resultado: DY anual 12,22%, CDB líquido 11,26%, alvo máximo R$ 8,12. Com 3 p.p., alvo de R$ 6,98. Valores de exemplo devem ser atualizados conforme necessário.

## 2. Como publicar gratuitamente no GitHub Pages

**O aplicativo não foi publicado.** Faça os passos abaixo apenas quando desejar disponibilizá-lo publicamente.

1. Entre em https://github.com e crie um repositório (botão + → New repository).
2. Nome sugerido: `analise-financeira`. Escolha **Public** para usar GitHub Pages no plano gratuito. Você pode inicializar com README.
3. Na aba Code, selecione Add file → Upload files. Envie o conteúdo extraído do ZIP, mantendo a pasta `icons` e seus dois arquivos. O `index.html` precisa ficar na raiz do repositório. Não envie o ZIP fechado nem uma pasta extra envolvendo todos os arquivos. Se o README já existir, substitua-o pelo deste projeto.
4. Confirme o envio em Commit changes, na branch `main`.
5. No repositório, abra Settings → Pages.
6. Em Build and deployment, selecione Source: Deploy from a branch. Escolha `main` e `/ (root)`. Clique em Save.
7. Aguarde o GitHub concluir a implantação. Em Settings → Pages, use Visit site. O endereço normalmente será `https://SEU-USUARIO.github.io/analise-financeira/`.
8. Abra o endereço pelo navegador de cada dispositivo. Após o primeiro acesso online, teste desconectando e recarregando o aplicativo.

O repositório e o site serão públicos; não inclua dados pessoais, senhas nem chaves. O arquivo de exemplo contém apenas premissas da calculadora. O serviço gratuito está sujeito às condições do GitHub.

Documentação oficial:
https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 3. Instalar no PC, celular e tablet

- **Windows (Chrome/Edge):** abra o endereço publicado. Utilize o botão “Instalar app” ou a opção de instalação no menu do navegador, quando oferecida.
- **Samsung/Android (Chrome):** menu de três pontos → Instalar aplicativo ou Adicionar à tela inicial. O nome varia conforme a versão.
- **iPhone/iPad:** no Safari, Compartilhar → Adicionar à Tela de Início.
- As preferências são independentes em cada navegador/dispositivo. Limpar os dados do site pode apagar preferências e cache offline.

## 4. Método de cálculo

- CDI anual: taxa efetiva anual, constante na simulação.
- CDB bruto: (1 + ((1 + CDI)^(1/252) − 1) × percentual do CDI)^252 − 1, com percentuais escritos como decimais.
- CDB líquido: retorno bruto × (1 − alíquota selecionada). O padrão é 17,5% em 365 dias; as outras opções são apenas simulações com prazo anual fixo.
- Dividendo anual: dividendo mensal × 12, ajustado pelo corte opcional.
- DY anual projetado: dividendo anual / cotação.
- DY anual exigido: retorno líquido do CDB + margem adicional (pontos percentuais).
- Preço-alvo: dividendo anual / DY anual exigido, arredondado para baixo ao centavo.

A análise supõe dividendos isentos quando atendidas as condições legais, ausência de reinvestimento, cota estável e taxas constantes. O preço-alvo é um filtro quantitativo de rendimentos, não uma recomendação de compra. Não constitui garantia de segurança. Uma queda da cota ou dos dividendos pode reduzir o retorno. O CDI deve ser atualizado manualmente.

## 5. Estrutura para expandir

- `index.html`: interface e navegação de calculadoras.
- `styles.css`: estilos responsivos e componentes compartilhados.
- `finance.js`: funções de cálculo independentes da interface.
- `app.js`: interação, preferências locais e instalação.
- `manifest.webmanifest`: identificação e configuração da PWA.
- `sw.js`: cache de arquivos para modo offline.
- `icons/`: ícones para instalação.

Para acrescentar calculadoras, inclua seus componentes na navegação e funções no módulo de cálculo. Ao adicionar arquivos, atualize a lista ASSETS e aumente CACHE no service worker (ex.: v1.0.1). Para publicar atualizações, substitua os arquivos no mesmo repositório; o endereço permanece o mesmo.

## Atualização 1.1

No GitHub, envie os arquivos index.html, styles.css, app.js, finance.js, sw.js e README.md para a raiz do mesmo repositório e confirme o commit. As imagens e o manifesto permanecem iguais. Após a publicação, abra o endereço online e recarregue; se necessário, feche todas as janelas do aplicativo e abra novamente. As preferências existentes são mantidas, com IR padrão de 17,5% nas instalações anteriores.

## Atualização 1.2

Seletor de IR compacto, com prazo tributário abaixo (até 180 dias: 22,5%; 181–360 dias: 20%; 361–720 dias: 17,5%; acima de 720 dias: 15%). A projeção de rendimento continua anual; a faixa tributária não altera o período de cálculo. Fonte: https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=67494 (IN RFB 1.585/2015, art. 46).

Para atualizar a versão 1.1, substitua index.html, styles.css, app.js, sw.js e README.md no mesmo repositório. O pacote completo também pode ser enviado para substituir os arquivos existentes.

## Atualização 1.3

O modo Atual usa o CDI anualizado (SGS 4389) e a meta Selic definida pelo Copom (SGS 432). Ambas são exibidas com data de referência individual e data/hora da última consulta bem-sucedida (horário de Brasília). O CDI é usado diretamente no cálculo; a Selic é apenas informativa. A consulta HTTPS utiliza a API JSON do Banco Central, sem chave, filtrando os últimos 31 dias até a data atual no Brasil para evitar registros futuros. Fontes oficiais: https://www3.bcb.gov.br/sgspub/consultarvalores/consultarValoresSeries.do?method=consultarSeries&series=4389 e https://dadosabertos.bcb.gov.br/dataset/432-taxa-de-juros---meta-selic-definida-pelo-copom.

A última consulta válida fica no localStorage. Se falhar ou ficar offline, o aplicativo mantém as últimas taxas válidas e sinaliza a condição. Se nunca houver consulta bem-sucedida, o modo Atual não calcula com dados fictícios; use Simulação para digitar taxas. O aviso após 24 horas indica idade da consulta, não necessariamente que a taxa de mercado mudou. A consulta é feita ao abrir online, ao reconectar e manualmente pelo botão de atualização.

No modo Simulação, o usuário digita o CDI ou estima CDI = Selic − diferença escolhida, sem sobrescrever as taxas oficiais. A diferença inicial de 0,10 p.p. é ilustrativa, não regra. O primeiro acesso usa margem 0 p.p.; Restaurar retorna a zero. Preferências previamente salvas são mantidas.

Para atualizar, envie **todos os arquivos extraídos** à raiz do mesmo repositório, inclusive o novo rates.js, e confirme o commit. O manifesto e os ícones não mudaram. O service worker foi atualizado para armazenar a versão 1.3.0. Depois da publicação abra online; se necessário feche/reabra e recarregue.

## Atualização 1.4 — Compra e Carteira

Escolha Compra para o preço-alvo pelo critério de rendimento ou Carteira para comparar a posição atual com a hipótese de vender e aplicar o capital líquido em CDB. Os campos adicionais são preço médio, quantidade, preço de venda e custos operacionais estimados da venda (entrada manual, padrão zero; IR estimado automaticamente). No modo Carteira o app mostra rendimentos anuais, ganho/prejuízo bruto na venda, capital líquido, DY sobre preço médio e preço de venda e diferença de saldos finais. O FII é simulado com a cota constante ao preço indicado e sem venda futura; o CDB usa o capital líquido após os custos informados e o IR estimado. O ganho/prejuízo histórico não é contado novamente. A margem altera somente a meta de DY. As alíquotas do seletor são do CDB; a venda de FIIs possui cálculo separado de IR estimado a 20%. Não há recomendação automática de investimento.

### Consulta por ticker: modo local

A busca automática de cotação e último rendimento via uma fonte gratuita não foi ativada. A API pública do Capital Agora forneceu a cotação de GARE11, mas não incluiu cabeçalho CORS para acesso direto via navegador, nem informou o último dividendo em reais (o percentual do informe mensal tem outra referência). As rotas completas de rendimento da brapi requerem plano Pro para tickers em geral. Não instalamos proxies, serviços pagos nem chaves de API.

- Digite o ticker e consulte a B3 pelo link; preencha a cotação, o rendimento mensal e, se necessário, os dados da carteira.
- Os dados digitados são guardados localmente por ticker, com data/hora da edição, e recuperados pelo botão Buscar salvo. A data é de edição manual, não a data de mercado. Ao trocar de ticker, os campos do ativo anterior são limpos para não misturar dados. A consulta local funciona offline.
- O exemplo inicial GARE11 é manual, não uma cotação atual. Quantidade e preço médio de exemplo são editáveis.

Referências: https://www.capitalagora.com.br/api · https://brapi.dev/docs/fiis · https://dados.cvm.gov.br/dataset/fii-doc-inf_mensal · https://www.b3.com.br/pt_br/produtos-e-servicos/negociacao/renda-variavel/fundos-de-investimento-imobiliario-fii.htm

### Publicação

Envie todos os arquivos extraídos para a raiz do mesmo repositório, inclusive o novo fii-data.js, e confirme o commit. O site continua no mesmo endereço. A versão 1.4 do cache offline inclui o novo módulo. As preferências armazenadas são preservadas.

## Atualização 1.4.1

O campo ticker converte automaticamente letras minúsculas em maiúsculas durante a digitação e a colagem (ex.: mxrf11 → MXRF11), incluindo valores recuperados de preferências antigas. As demais funcionalidades permanecem inalteradas. Para atualizar envie os arquivos do pacote ao mesmo repositório e confirme o commit.

## Atualização 1.4.2

No modo Carteira, o ganho/prejuízo bruto na venda mostra simultaneamente o valor em reais e o percentual em relação ao valor de aquisição: (valor bruto de venda − valor de aquisição) / valor de aquisição × 100. Ganhos em verde, prejuízos em vermelho e zero em cor neutra. Não inclui rendimentos, impostos ou custos de venda.

## Atualização 1.4.3

A margem de segurança, o DY mínimo exigido e a margem efetiva ficam exclusivamente no modo Compra. Na Carteira, a margem não participa de nenhum cálculo; o resultado compara rendimentos e saldos finais sem meta adicional. A preferência de margem é preservada ao retornar a Compra. A redução projetada dos dividendos e os impostos/custos de venda permanecem disponíveis.

## Atualização 1.4.4

A margem de segurança volta ao modo Carteira, com DY mínimo exigido, margem efetiva e indicação de cumprimento do critério de DY. A meta é CDB líquido + margem em pontos percentuais; os valores em reais de rendimentos e patrimônio permanecem independentes da margem. Os campos passam a se chamar DY anual sobre o capital investido e DY anual sobre o valor de venda. Em Simular riscos e custos da venda, pode-se informar separadamente redução de dividendos e desvalorização futura da cota (ambos zero por padrão). A desvalorização projetada afeta somente o saldo final do FII e a diferença patrimonial; não altera ganho/prejuízo da venda atual, nem DY ou dividendos simulados. A perda projetada é um cenário, não previsão.

## Atualização 1.4.5

No modo Carteira, o IR estimado de venda de FII é calculado automaticamente a 20% do ganho positivo líquido dos custos operacionais dedutíveis, com preço médio informado incluindo custos de aquisição. Na ausência de ganho líquido o IR estimado é zero. O capital para reinvestir é o valor bruto da venda menos custos e IR estimado. Não há apuração mensal, compensação de prejuízos ou abatimento de IR retido na fonte; portanto o resultado é uma simulação e não o valor definitivo do DARF. Por segurança, o antigo campo que agrupava IR e custos não é reutilizado, evitando dupla contagem. Os demais dados são preservados. A alíquota configurável continua exclusiva do CDB.

## Atualização 1.4.6

Ícones discretos de informação ao lado dos campos e resultados dos modos Compra e Carteira. Cada ícone abre uma explicação acessível, fechável por botão ou Escape, disponível também offline. O botão Carregar salvos recupera apenas dados manuais do dispositivo. Não há consulta automática de cotações ou rendimentos de FIIs. A consulta de Selic/CDI ao Banco Central e os cálculos anteriores permanecem inalterados. A versão inclui help.js e o novo cache offline; envie todos os arquivos extraídos.

# Arquitetura

O ElectroGestor est? organizado como uma aplica??o est?tica sem depend?ncias externas, adequada para deploy em Vercel, Netlify ou qualquer hospedagem de arquivos.

## Responsabilidades atuais

- Autentica??o local de perfis de demonstra??o: cliente, t?cnico e gerente.
- Dashboard por perfil e filtros de visibilidade.
- Fluxo operacional de pedidos e status.
- Triagem, servi?os t?cnicos, engenharia, materiais, or?amento, financeiro, gest?o e relat?rios.
- Assistente operacional com inten??es, confirma??es e navega??o guiada.
- Temas visuais persistidos no navegador.

## Pr?ximas evolu??es recomendadas

- Separar `src/scripts/app.js` por dom?nio quando o projeto ganhar build step: `auth`, `orders`, `engineering`, `finance`, `bot` e `ui`.
- Trocar o estado em mem?ria por uma API ou banco de dados.
- Criar camada de persist?ncia para usu?rios, pedidos, materiais e relat?rios.
- Adicionar testes automatizados para regras de status, permiss?es por perfil e c?lculos t?cnicos.
- Substituir os handlers inline por eventos declarativos quando houver bundler/framework.

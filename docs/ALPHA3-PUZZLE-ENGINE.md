# Alpha 3 — Fundação experimental do Puzzle Engine

A campanha V9.2 permanece intacta. Este módulo é independente do jogo e ainda não é chamado pelo motor ou pelo editor.

## Implementado
- Fontes: placa (estado externo), alavanca, botão temporizado e runa (alternância).
- Regras: todas, qualquer ou quantidade mínima; saída com opção de permanecer ativa.
- Relógio explícito, reinício, snapshot/restauração e registro de mudanças.
- Validação de IDs, referências, duração e quantidades. Não permite dependências entre regras nesta etapa.

## Próxima integração
Conectar fontes à física e à interação E/toque; aplicar saídas a portas com proteção contra esmagamento, armadilhas e diálogos; incluir estado no checkpoint; criar editor visual e depurador. O formato de campanha v4 permanece compatível, com lógica opcional futura. Nenhuma alteração nas fases existentes.

## Testes
`node tests/test_puzzle_logic.cjs` — 13 testes isolados.

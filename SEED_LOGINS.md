# Logins de exemplo (dados seed — V4__seed_dados_exemplo.sql)

Todos os usuários abaixo usam a mesma senha: **`admin123`**.

Aplicados automaticamente pelo Flyway ao subir o backend (`V3` cria o gerente,
`V4` cria o restante). Não é preciso rodar nada manualmente — basta iniciar a
aplicação com o banco vazio ou já migrado até V2.

| Perfil               | Nome              | Email                         | O que dá pra ver no dashboard/telas                          |
|-----------------------|-------------------|--------------------------------|----------------------------------------------------------------|
| Gerente               | Gerente Inicial   | `gerente@haras.local`          | Visão geral do haras (contagens gerais, estoque baixo, etc.)   |
| Médico Veterinário    | Fernanda Alves    | `vet1@haras.local`             | Atendimentos realizados por ela, equinos atendidos             |
| Médico Veterinário    | Ricardo Souza     | `vet2@haras.local`             | Idem, outro conjunto de atendimentos                           |
| Tratador              | Jonas Pereira     | `tratador1@haras.local`        | Limpezas registradas, equinos cuidados                         |
| Tratador              | Marcos Lima       | `tratador2@haras.local`        | Idem                                                            |
| Treinador             | Camila Duarte     | `treinador1@haras.local`       | Treinos ministrados, desempenho médio                          |
| Treinador             | Felipe Rocha      | `treinador2@haras.local`       | Idem                                                            |
| Competidor            | Beatriz Nunes     | `competidor1@haras.local`      | Participações (Senha), resultados e premiação total            |
| Competidor            | Lucas Martins     | `competidor2@haras.local`      | Idem                                                            |
| Proprietário          | Renata Costa      | `proprietario1@haras.local`    | Quantidade de equinos próprios                                 |
| Proprietário          | Eduardo Tavares   | `proprietario2@haras.local`    | Idem                                                            |

Cada pessoa acima tem só um papel além de nenhum (não acumulam papéis), para
deixar claro qual dashboard corresponde a qual perfil. O sistema em si suporta
múltiplos papéis por pessoa (ver `CONTEXT_LLM.md`).

Dados relacionados também populados: 8 equinos, 2 competições com 3 categorias
e 4 senhas/resultados, 6 atendimentos com tratamentos e medicamentos aplicados,
6 itens de estoque (3 medicamentos + 3 alimentos) com movimentações e
alimentações, 4 limpezas com tratadores e equinos vinculados.

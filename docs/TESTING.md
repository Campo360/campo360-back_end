# Estrategia de testes do Campo360

## Prioridade

1. Isolamento por usuario.
2. Regras de criacao, atualizacao e exclusao.
3. Relacionamentos entre entidades.
4. Validacoes de entrada.
5. Agregacoes do dashboard.

## Padrao

Usar Arrange, Act, Assert.

## Service tests

Devem validar regra de negocio diretamente.

Exemplos:
- Deve criar cultura para o usuario.
- Nao deve atualizar cultura de outro usuario.
- Nao deve criar perda em cultura de outro usuario.

## HTTP tests

Devem validar comportamento da API.

Exemplos:
- POST retorna status correto.
- GET retorna apenas dados do usuario autenticado.
- Requisicao sem token retorna unauthorized.

## Banco de testes

Os testes de service que gravam dados possuem uma trava para evitar uso acidental do banco de desenvolvimento.
Antes de executar a suite com banco, configure um PostgreSQL dedicado para testes e garanta que `DB_DATABASE`
ou `DATABASE_URL` contenha `test` no nome.

Variaveis minimas para a suite:
- `NODE_ENV=test`
- `APP_KEY`
- `APP_URL`
- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_DATABASE`
- `DATABASE_URL`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

O projeto usa `SMTP_USER` e `SMTP_PASS` em `start/env.ts` e `config/mail.ts`.
Os testes de e-mail usam `mail.fake()` do AdonisJS e nao dependem de SMTP real.

Comandos uteis:
- `node ace test`
- `npm test`
- `npm run typecheck`
- `npm run lint`

## O que evitar

- Testar implementacao interna sem regra de negocio.
- Depender de dados manuais.
- Criar testes que passam mesmo com falha de seguranca.

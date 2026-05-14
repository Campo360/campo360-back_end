# Estratégia de testes do Campo360

## Prioridade

1. Isolamento por usuário.
2. Regras de criação, atualização e exclusão.
3. Relacionamentos entre entidades.
4. Validações de entrada.
5. Agregações do dashboard.

## Padrão

Usar Arrange, Act, Assert.

## Service tests

Devem validar regra de negócio diretamente.

Exemplos:
- Deve criar cultura para o usuário.
- Não deve atualizar cultura de outro usuário.
- Não deve criar perda em cultura de outro usuário.

## HTTP tests

Devem validar comportamento da API.

Exemplos:
- POST retorna status correto.
- GET retorna apenas dados do usuário autenticado.
- Requisição sem token retorna unauthorized.

## O que evitar

- Testar implementação interna sem regra de negócio.
- Depender de dados manuais.
- Criar testes que passam mesmo com falha de segurança.
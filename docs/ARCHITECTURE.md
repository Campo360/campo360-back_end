# Arquitetura do Campo360

## Camadas

Controller:
- Recebe HTTP request.
- Obtém `auth.user`.
- Valida payload.
- Chama service.
- Retorna response.

Service:
- Executa regra de negócio.
- Aplica escopo por usuário.
- Consulta models.
- Lança erros de domínio.

Model:
- Define tabela, campos e relacionamentos.

Validator:
- Define contrato de entrada da API.

## Regra crítica

Todo recurso deve ser filtrado pelo usuário autenticado.

Exemplo:
- Culture pertence a User.
- Loss pertence a Culture.
- Animal pertence a User.
- Machine pertence a User.
- Dashboard agrega dados por User.
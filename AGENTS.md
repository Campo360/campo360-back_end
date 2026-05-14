# AGENTS.md

## Projeto

Antes de implementar regras novas, leia `docs/ARCHITECTURE.md`.

Este repositório é o backend do Campo360, uma aplicação para gestão de propriedades rurais.

Stack principal:
- AdonisJS 6
- TypeScript
- Lucid ORM
- PostgreSQL
- VineJS
- Auth middleware
- Arquitetura em camadas: Controller -> Service -> Model

## Regras arquiteturais

- Controllers devem ser finos.
- Services concentram regra de negócio.
- Validators concentram validação de entrada.
- Models representam persistência e relacionamentos.
- Não colocar regra de negócio complexa diretamente no controller.
- Não alterar migrations existentes sem necessidade explícita.
- Não alterar contratos de API sem justificar.

## Regras de domínio

- Todo recurso pertence a um usuário por `userId` ou `user_id`.
- Um usuário nunca pode acessar, editar ou deletar dados de outro usuário.
- Toda query sensível deve filtrar por usuário autenticado.
- Loss pertence a Culture.
- Weight pertence a Animal.
- Dashboard deve agregar somente dados do usuário autenticado.

## Padrão de código

- Usar TypeScript com tipagem explícita quando melhorar clareza.
- Evitar `any`.
- Usar `firstOrFail()` quando a ausência do recurso deve gerar erro.
- Usar `where('user_id', userId)` ou equivalente em operações protegidas por usuário.
- Não criar abstrações prematuras.
- Não instalar dependências sem necessidade.

## Padrão de testes

- Priorizar testes de service para regras de negócio.
- Depois criar testes HTTP para controllers.
- Usar Arrange, Act, Assert.
- Cada teste deve criar seus próprios dados.
- Não depender de dados manuais no banco.
- Testar sucesso e erro.
- Testar isolamento por usuário.
- Rodar os testes após alterar código relacionado.

## Comandos úteis

- Instalar dependências: npm install
- Rodar testes: node ace test
- Rodar lint, se existir: npm run lint
- Rodar typecheck, se existir: npm run typecheck

## Restrições

- Não modificar código de produção apenas para facilitar teste.
- Não mascarar erro com assert genérico.
- Não remover validações.
- Não alterar rotas sem necessidade.
- Não criar factories, helpers ou abstrações se o teste puder ser simples.
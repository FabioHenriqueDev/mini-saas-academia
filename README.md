# Mini SaaS Academia — API

API REST para uma plataforma de academia, desenvolvida com Node.js, TypeScript, Express, Prisma e PostgreSQL. Ela oferece operações de cadastro e autenticação de usuários e gerenciamento de exercícios associados a alunos e personal trainers.

> **Escopo atual:** o Docker Compose deste projeto sobe o banco PostgreSQL. A API é executada localmente pelo Node.js; ela ainda não é um serviço containerizado.

## Sumário

- [Tecnologias](#tecnologias)
- [Como a aplicação está organizada](#como-a-aplicação-está-organizada)
- [Pré-requisitos](#pré-requisitos)
- [Configuração do ambiente](#configuração-do-ambiente)
- [PostgreSQL com Docker](#postgresql-com-docker)
- [Instalação e execução da API](#instalação-e-execução-da-api)
- [Fluxos da aplicação](#fluxos-da-aplicação)
- [Autenticação e autorização](#autenticação-e-autorização)
- [Rotas disponíveis](#rotas-disponíveis)
- [Modelo de dados](#modelo-de-dados)
- [Melhorias futuras](#melhorias-futuras)

## Tecnologias

- **Node.js e TypeScript** — execução e tipagem do código.
- **Express 5** — servidor HTTP e definição das rotas.
- **PostgreSQL 16** — banco de dados relacional executado em container Docker.
- **Prisma 7** — acesso ao banco, geração do client e gerenciamento de migrations.
- **JWT (`jsonwebtoken`)** — emissão e validação de tokens de autenticação.
- **bcrypt** — hash de senhas antes de persistir os dados.
- **Zod** — validação dos dados de entrada em entidades e login.
- **cpf-cnpj-validator** — validação do CPF informado no cadastro.

## Como a aplicação está organizada

O fluxo de uma requisição segue, em linhas gerais, esta estrutura:

1. **Rotas** em `src/routes/main.ts` recebem a chamada HTTP e definem se ela exige autenticação.
2. **Middlewares** validam o token e, nas operações restritas, verificam se o usuário autenticado é personal trainer.
3. **Controllers** extraem parâmetros e dados do corpo da requisição, chamam os serviços e traduzem o resultado em respostas HTTP.
4. **Services** concentram as regras de negócio, como validar credenciais, verificar permissões e conferir a existência dos usuários e exercícios.
5. **Repositories** fazem a comunicação com o banco através do Prisma.
6. **Entidades e schemas** validam os dados e preparam valores, como o hash da senha, antes da persistência.

Arquivos principais:

| Diretório/arquivo | Responsabilidade |
| --- | --- |
| `src/server.ts` | Configura o Express, o CORS e o JSON; inicia o servidor na porta configurada. |
| `src/routes/` | Registra as rotas da API e seus middlewares. |
| `src/controllers/` | Implementa a camada HTTP dos usuários e exercícios. |
| `src/services/` | Implementa regras de negócio. |
| `src/repository/` | Encapsula operações de leitura e gravação no banco. |
| `src/domain/entities/` | Define validações e preparação dos dados de domínio. |
| `src/middlewares/` | Valida JWT e restringe rotas a personal trainers. |
| `src/database/prisma.ts` | Cria o client Prisma com o adapter PostgreSQL. |
| `prisma/schema.prisma` | Define os modelos `User` e `Exercise`. |
| `prisma/migrations/` | Guarda o histórico versionado de alterações no banco. |
| `docker-compose.yml` | Define o container PostgreSQL e o volume persistente. |

## Pré-requisitos

- Node.js e npm.
- Docker Desktop ou Docker Engine com o plugin `docker compose`.
- Git (opcional, para clonar o repositório).

## Configuração do ambiente

Crie um arquivo `.env` na raiz do projeto. O Docker Compose usa esse arquivo para configurar o PostgreSQL, e a API/Prisma também leem dele as configurações de conexão e autenticação.

Exemplo de formato — substitua os valores pelos seus:

```env
POSTGRES_USER=academia_user
POSTGRES_PASSWORD=troque_por_uma_senha_segura
POSTGRES_DB=academia_db

DATABASE_URL="postgresql://academia_user:troque_por_uma_senha_segura@localhost:5432/academia_db?schema=public"
JWT_SECRET=troque_por_um_segredo_longo_e_aleatorio
PORT=3000
```

### O que cada variável configura

- `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB`: usuário, senha e banco inicializados pela imagem oficial do PostgreSQL no container.
- `DATABASE_URL`: conexão usada pelo Prisma. Como a API é executada fora do Docker, a conexão local utiliza `localhost:5432`. Os valores de usuário, senha e banco precisam corresponder aos definidos para o container.
- `JWT_SECRET`: segredo usado para assinar e verificar os tokens JWT. Mantenha-o privado e não reutilize o valor de exemplo.
- `PORT`: porta HTTP da API. Se não definida, o servidor usa `3000`.

> **Segurança:** não versionar o `.env`, não compartilhar seus segredos e não usar valores de exemplo em produção. Se a senha do PostgreSQL contiver caracteres especiais, eles precisam ser codificados corretamente na URL de conexão.

## PostgreSQL com Docker

O `docker-compose.yml` configura:

- A imagem `postgres:16`.
- O container chamado `postgres`.
- A publicação da porta `5432` do container na porta `5432` do host.
- O carregamento das variáveis de configuração a partir do `.env`.
- O volume nomeado `postgres_data`, montado em `/var/lib/postgresql/data`, para persistir os dados.
- A política de reinício `always`.

Na raiz do projeto, inicie o banco:

```bash
docker compose up -d
```

Confira se está em execução:

```bash
docker compose ps
```

Consulte os logs do banco:

```bash
docker compose logs -f postgres
```

Para parar os serviços sem remover os dados:

```bash
docker compose down
```

O volume `postgres_data` permanece após `docker compose down`; portanto, reiniciar o container não apaga os dados. Remover o volume com `docker compose down -v` **apaga permanentemente os dados locais do banco**. Faça backup antes de qualquer operação destrutiva.

> O Compose deste repositório contém apenas o serviço do PostgreSQL. Como o servidor Node é iniciado na máquina host, `localhost` é o endereço adequado no `DATABASE_URL`. Caso a API também seja colocada em um container, ela deverá usar o nome do serviço/container na rede Docker (por exemplo, `postgres`) em vez de `localhost`.

## Instalação e execução da API

Com o PostgreSQL iniciado e o `.env` configurado:

```bash
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

O servidor ficará disponível em `http://localhost:3000` (ou na porta definida em `PORT`).

### Banco e migrations

- `npm run prisma:generate` gera o Prisma Client usado pela aplicação.
- `npm run prisma:migrate` executa `prisma migrate dev --name init`, aplicando migrations pendentes no ambiente de desenvolvimento.
- `npm run prisma:studio` abre o Prisma Studio para inspecionar os dados.

As migrations existentes em `prisma/migrations/` são o histórico de alterações do esquema. Em um banco novo, aplique-as antes de usar os endpoints que acessam o banco. Ao alterar o modelo, crie e revise uma migration de desenvolvimento antes de compartilhá-la com o restante da equipe.

## Fluxos da aplicação

### Cadastro de usuário

1. O cliente envia nome, e-mail, senha e CPF para `POST /users`.
2. A entidade valida os campos, valida o CPF e normaliza seu valor removendo caracteres não numéricos.
3. O serviço verifica se o e-mail ou CPF já está cadastrado.
4. A senha é transformada em hash com bcrypt antes de ser armazenada.
5. O usuário é salvo e a API retorna `201 Created`.

**Comportamento atual importante:** o cadastro não recebe o campo `personal`; a implementação usa `true` como valor padrão. Assim, os usuários criados por `POST /users` são registrados como personal trainers. O fluxo atual ainda não oferece uma rota ou payload para cadastrar alunos diretamente.

### Login

1. O cliente envia e-mail e senha para `POST /users/login`.
2. O serviço valida o formato dos dados, procura o usuário pelo e-mail e compara a senha com o hash persistido.
3. Se as credenciais forem válidas, a API emite um JWT com o identificador do usuário e o indicador `personal`.
4. O token expira em **1 dia**. A resposta também informa `expiresIn` e dados básicos do usuário.
5. O cliente envia o token nas chamadas protegidas usando o cabeçalho `Authorization: Bearer <token>`.

### Operações com exercícios

- Um personal trainer autenticado pode criar exercícios para um usuário/aluno existente, consultar por ID, editar e excluir.
- Na criação, o ID do personal é obtido a partir do token; o corpo informa o ID do aluno e os dados do exercício.
- A consulta por ID aceita usuário autenticado: o aluno associado ao exercício ou um personal pode consultá-lo.
- Na edição, o serviço verifica se o exercício existe e se pertence ao personal autenticado.
- A rota de exclusão está registrada como `DELETE /exercises/:id`, mas o controller atualmente obtém o ID do exercício do campo `id` no **corpo** da requisição. Portanto, envie esse campo no corpo até que o contrato seja uniformizado.

## Autenticação e autorização

A autenticação é baseada em JWT assinado com `JWT_SECRET`. O payload inclui o ID do usuário e o valor booleano `personal`; a validade do token é de 1 dia.

Exemplo de cabeçalho para uma rota protegida:

```http
Authorization: Bearer SEU_TOKEN_JWT
```

Há dois middlewares:

- `verifyJwtMiddleware`: exige um token válido e disponibiliza os dados do usuário autenticado para a requisição.
- `verifyJwtMiddlewarePersonal`: além de validar o token, exige que o campo `personal` seja `true`.

Sem token ou com token inválido/expirado, as rotas protegidas respondem com erro de autenticação. Rotas exclusivas de personal também recusam usuários sem esse perfil. O middleware de autenticação retorna erro se `JWT_SECRET` não estiver configurado.

> O perfil presente no token reflete o valor emitido no login. Após qualquer alteração de perfil, o cliente deve autenticar novamente para obter um token atualizado.

## Rotas disponíveis

Todas as rotas usam JSON. Rotas marcadas como **JWT** exigem `Authorization: Bearer <token>`; **JWT + personal** exige, além disso, perfil de personal trainer.

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `POST` | `/users` | Público | Cadastra usuário (atualmente, como personal trainer). |
| `POST` | `/users/login` | Público | Valida credenciais e retorna JWT. |
| `PUT` | `/users` | JWT | Atualiza os dados do usuário autenticado. |
| `GET` | `/users/cpf/:cpf` | JWT + personal | Consulta usuário pelo CPF. |
| `GET` | `/users/:id` | JWT + personal | Consulta usuário pelo ID. |
| `POST` | `/exercises` | JWT + personal | Cria exercício associado a aluno e personal. |
| `GET` | `/exercises/:id` | JWT | Consulta exercício; a regra de negócio limita o acesso ao aluno associado ou a um personal. |
| `PUT` | `/exercises/:id` | JWT + personal | Edita exercício pertencente ao personal autenticado. |
| `DELETE` | `/exercises/:id` | JWT + personal | Exclui exercício; atualmente o ID também deve ser enviado no corpo como `id`. |

### Exemplos de chamadas

Cadastro:

```http
POST /users
Content-Type: application/json
```

```json
{
  "name": "Ana Silva",
  "email": "ana@example.com",
  "password": "senha-segura",
  "cpf": "123.456.789-09"
}
```

Login:

```http
POST /users/login
Content-Type: application/json
```

```json
{
  "email": "ana@example.com",
  "password": "senha-segura"
}
```

Após o login, use o token recebido no cabeçalho `Authorization` das requisições protegidas.

Criação de exercício (token de personal obrigatório):

```http
POST /exercises
Authorization: Bearer SEU_TOKEN_JWT
Content-Type: application/json
```

```json
{
  "id_user": 2,
  "exercise_name": "Agachamento livre",
  "description": "Manter a postura durante o movimento.",
  "series": 4,
  "repetitions": 12
}
```

O `id_personal` não precisa ser enviado: ele é obtido do token autenticado. O usuário indicado por `id_user` precisa existir e não pode ser outro personal trainer. Nome do exercício deve ter pelo menos 5 caracteres; séries e repetições devem ser inteiros positivos.

Exclusão de exercício (com o comportamento atual do controller):

```http
DELETE /exercises/1
Authorization: Bearer SEU_TOKEN_JWT
Content-Type: application/json
```

```json
{
  "id": 1
}
```

## Modelo de dados

### `User`

Armazena nome, e-mail único, hash da senha, CPF único, indicador de perfil personal (`personal`), e datas de criação e atualização. Um usuário pode estar associado a exercícios como aluno ou como personal.

### `Exercise`

Armazena nome, descrição opcional, séries e repetições. Cada exercício referencia dois usuários: `id_user` (aluno) e `id_personal` (personal responsável).

As tabelas físicas são mapeadas como `users` e `exercises`. As relações no Prisma mantêm os vínculos entre exercícios, alunos e personal trainers.

## Melhorias futuras

- **Testes unitários e de integração das rotas:** cobrir cadastro, login, validação de token, permissões por perfil, erros de validação, operações CRUD e casos de acesso não autorizado. Criar uma estratégia para banco de teste isolado e adicionar comandos de teste ao `package.json`.
- **Frontend integrado à API:** desenvolver uma interface para alunos e personal trainers, com fluxos de cadastro/login, gerenciamento de exercícios e consumo centralizado dos endpoints.
- **Recursos com IA:** explorar recomendações de treino personalizadas, sugestões de progressão de cargas e assistência para montar ou adaptar rotinas, sempre com validação e supervisão profissional.
- **Cadastro e gestão de perfis:** permitir selecionar e administrar os papéis de aluno e personal, com regras explícitas de autorização e fluxos para vincular alunos a profissionais.
- **Contrato da API e documentação interativa:** documentar schemas, exemplos, respostas e códigos de erro com OpenAPI/Swagger. Uniformizar o uso de IDs na URL e no corpo das requisições, especialmente na exclusão de exercícios.
- **Robustez para produção:** adicionar configuração segura de CORS, logs estruturados, tratamento centralizado de erros, validação consistente de payloads, rate limiting, política de rotação de segredos e estratégia de backups do PostgreSQL.
- **Containerização completa e CI:** avaliar um serviço para a API no Compose e automatizar lint, testes e migrations em pipeline de integração contínua.

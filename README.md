# Gestão de Conta Compartilhada

Criei este projeto para resolver um problema do dia a dia: dividir uma mesma conta com outra pessoa e conseguir acompanhar melhor quanto pertence a cada um, sem perder a visão do saldo total que temos em conjunto.

A proposta é manter uma única conta compartilhada, mas organizar o controle financeiro em saldos individuais. Assim, cada pessoa consegue acompanhar seus próprios lançamentos, enquanto o total apresenta a soma dos valores registrados para todos e serve como referência para o saldo da conta que dividimos.

## Como funciona

O sistema possui uma página web que permite visualizar os extratos e acompanhar os saldos. Cada lançamento é associado a um dos participantes e pode representar uma entrada ou uma saída de dinheiro:

- **Valores positivos:** representam entradas ou créditos na conta.
- **Valores negativos:** representam despesas ou saídas.

Com base nesses lançamentos, o sistema calcula o saldo individual de cada participante. Também soma as movimentações de todos para apresentar o total da conta compartilhada.

Pela interface, é possível alternar entre os participantes, consultar seus extratos e adicionar, editar ou excluir lançamentos. Dessa forma, o controle fica separado por pessoa, mas continua sendo possível visualizar o resultado da conta como um todo.

Os valores são registrados diretamente no sistema; não há integração automática com o banco. A ideia é usar os lançamentos para manter o controle visual e acompanhar o saldo da conta que compartilhamos.

## Tecnologias utilizadas

- **Java 21:** linguagem utilizada no desenvolvimento do back-end.
- **Spring Boot:** estrutura principal da aplicação e disponibilização da API.
- **Spring Data JPA / Hibernate:** comunicação entre a aplicação e o banco de dados.
- **PostgreSQL:** armazenamento dos participantes e dos lançamentos.
- **HTML, CSS e JavaScript:** desenvolvimento da interface web.
- **Maven:** gerenciamento das dependências e da construção do projeto.

## Estrutura geral

A aplicação é organizada em duas partes principais:

- **Back-end:** disponibiliza uma API responsável por receber as operações da interface, aplicar as regras do sistema e consultar ou atualizar os dados no PostgreSQL.
- **Front-end:** é a página web que acompanha a aplicação e permite visualizar os saldos e gerenciar os extratos. Ela se comunica com o back-end por meio da API.

A página web é disponibilizada pela própria aplicação Spring Boot, então a interface e a API são executadas juntas.

## Estrutura do projeto

O back-end está organizado em pacotes de acordo com a responsabilidade de cada parte:

- `controle`: recebe as requisições HTTP e disponibiliza os endpoints.
- `servico`: concentra as operações e regras utilizadas pela aplicação.
- `database/modelo`: contém as entidades que representam os dados persistidos.
- `database/repositorio`: faz o acesso ao banco de dados por meio do Spring Data JPA.
- `dto`: define os formatos de dados utilizados nas requisições e respostas da API.
- `handler`: trata algumas exceções e padroniza respostas de erro.
- `src/main/resources/static`: contém a página web, os estilos CSS, o JavaScript e os arquivos visuais utilizados pela interface.

## Banco de dados

Nesta versão, são utilizadas duas entidades principais:

- **Cliente:** representa cada participante da conta compartilhada, com identificador e nome.
- **Transação:** armazena o participante relacionado, o valor, a descrição e a data de criação do lançamento.

Cada transação fica vinculada a um participante. O saldo individual é calculado somando os valores das transações desse participante. Já o saldo total é calculado somando todas as transações cadastradas.

O projeto está configurado para se conectar a um banco PostgreSQL chamado `controleva`. O Hibernate utiliza `ddl-auto: update` para atualizar a estrutura das tabelas conforme as entidades, mas o banco de dados precisa existir previamente.

Os participantes também precisam estar cadastrados na tabela `cliente`. Nesta versão, a API disponibiliza a consulta dos participantes, mas ainda não possui endpoints para criar, editar ou excluir clientes. Depois que a aplicação criar a tabela pela primeira vez, os registros podem ser inseridos diretamente no banco, por exemplo:

```sql
INSERT INTO cliente (nome)
VALUES ('Participante 1'), ('Participante 2');
```

## Configuração e execução

### Pré-requisitos

- Java 21 instalado.
- Maven instalado.
- PostgreSQL instalado e em execução.
- Um banco de dados chamado `controleva` criado no PostgreSQL.

### Variáveis de ambiente

A conexão com o banco é configurada por variáveis de ambiente, para não deixar usuário e senha diretamente no arquivo de configuração.

Defina as variáveis antes de iniciar a aplicação. Exemplo para Linux:

```bash
export IPSERVIDOR=localhost
export USUARIO=appuser
export SENHA='sua_senha'
```

`IPSERVIDOR` deve apontar para o endereço do servidor PostgreSQL. Caso o banco esteja em outra máquina, utilize o IP ou endereço correspondente no lugar de `localhost`.



## Endpoints da API

Todos os endpoints da API utilizam o prefixo `/v1`.

### Participantes

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/v1/cliente` | Lista os participantes cadastrados. |
| `GET` | `/v1/cliente/{id}/saldo` | Consulta o saldo calculado de um participante. |

### Lançamentos

| Método | Endpoint | Descrição |
|---|---|---|
| `GET` | `/v1/transacoes` | Lista todos os lançamentos. |
| `GET` | `/v1/transacoes/cliente/{id}` | Lista os lançamentos de um participante. |
| `GET` | `/v1/transacoes/saldoconta` | Consulta o saldo total da conta. |
| `POST` | `/v1/transacoes` | Cadastra um novo lançamento. |
| `PUT` | `/v1/transacoes/{id}` | Altera o valor e/ou a descrição de um lançamento existente. |
| `DELETE` | `/v1/transacoes/{id}` | Exclui um lançamento. |

### Exemplo de cadastro de lançamento

Requisição `POST /v1/transacoes`:

```json
{
  "idCliente": 1,
  "valor": -45.90,
  "descricao": "Mercado"
}
```

O campo `idCliente` identifica o participante ao qual o lançamento será vinculado. O campo `valor` aceita números positivos ou negativos: positivo para entrada e negativo para saída.

### Exemplo de alteração

Requisição `PUT /v1/transacoes/1`:

```json
{
  "valor": -52.90,
  "descricao": "Compras do mês"
}
```

Nesta operação, são alterados o valor e a descrição. O participante ao qual o lançamento está vinculado é mantido.

### Respostas

A API retorna os dados dos participantes, dos saldos e dos lançamentos em JSON. A exclusão de um lançamento retorna o status HTTP `204` quando concluída. Quando um participante ou lançamento solicitado não é encontrado, a aplicação retorna `404`.

A documentação interativa da API pode ser acessada, com a aplicação em execução, pelo Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

## Observações

- A interface web e a API são servidas pela mesma aplicação Spring Boot.
- Os dados dos lançamentos são armazenados no PostgreSQL; a página consulta a API para atualizar as informações exibidas.
- A seleção do participante é salva no armazenamento local do navegador e não altera os dados do banco.
- Esta versão não possui autenticação de usuários nem endpoints de gerenciamento dos participantes. Por isso, antes de disponibilizar a aplicação fora de uma rede confiável, é importante adicionar uma camada de autenticação e controle de acesso.


## Objetivo do projeto

Além de resolver uma necessidade minha, este projeto também é uma forma de praticar o desenvolvimento de aplicações com Java e Spring Boot, trabalhando com API, persistência de dados em banco relacional e integração entre back-end e front-end.

As informações sobre funcionalidades, ajustes e mudanças de cada versão ficam registradas nas **Releases** do projeto.

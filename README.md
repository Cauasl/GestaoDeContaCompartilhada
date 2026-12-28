Criação do readme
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

## Objetivo do projeto

Além de resolver uma necessidade minha, este projeto também é uma forma de praticar o desenvolvimento de aplicações com Java e Spring Boot, trabalhando com API, persistência de dados em banco relacional e integração entre back-end e front-end.

As informações sobre funcionalidades, ajustes e mudanças de cada versão ficam registradas nas **Releases** do projeto.
# OneFit

[English](./README.md) · **Português**

O OneFit é um aplicativo de acompanhamento de treinos com foco em uso offline, construído com **Expo / React Native**. Ele permite organizar bibliotecas de exercícios e treinos, executar treinos série por série, controlar o tempo de descanso, revisar o histórico e a evolução do treinamento e exportar ou importar seus dados — tudo armazenado localmente no dispositivo.

## Funcionalidades

- **Biblioteca de exercícios** — crie, edite e exclua exercícios com grupo muscular, equipamento e observações. Inclui exercícios iniciais em português.
- **Fichas de treino** — monte treinos com exercícios ordenados, séries, repetições e descanso-alvo, além de uma cor de destaque. Edite ou reordene os exercícios a qualquer momento.
- **Treino em andamento** — registre carga e repetições por série, com valores pré-preenchidos a partir da última sessão concluída quando disponível.
- **Sessões retomáveis** — o treino em andamento é persistido para que você possa sair do aplicativo e continuar de onde parou.
- **Cronômetro de descanso** — contagem regressiva entre séries com notificações locais e uma notificação persistente no Android para voltar rapidamente ao treino ativo.
- **Histórico e evolução** — consulte sessões passadas, veja detalhes série a série e acompanhe estatísticas por exercício, como médias, recordes pessoais, volume total e gráficos de progressão.
- **Painel inicial** — quantidade de treinos, volume e séries da semana em um só lugar.
- **Exportação e importação** — exporte e importe fichas de treino em JSON e exporte o histórico de treinos em CSV (com atalhos de período).
- **Privacidade e uso local** — todos os dados ficam em um banco SQLite local. Não é necessário conta, backend ou sincronização em nuvem.

## Tecnologias

- [Expo](https://docs.expo.dev/) SDK 58
- React Native 0.88 / React 19
- [Expo Router](https://docs.expo.dev/router/introduction/) para roteamento baseado em arquivos
- TypeScript (modo estrito)
- `expo-sqlite` para persistência local
- `expo-notifications` para notificações do cronômetro de descanso e do treino ativo
- `expo-file-system`, `expo-sharing` e `expo-document-picker` para exportação/importação
- `react-native-svg` para os gráficos de progressão
- `node:test` para os testes unitários

## Estrutura do Projeto

```text
src/
├── app/                    # Rotas do Expo Router (telas e layouts)
│   ├── (tabs)/             # Abas Início, Treinos, Exercícios e Histórico
│   ├── workout/            # Telas de treino ativo e editor de treino
│   └── exercise/[id].tsx   # Tela de detalhes e evolução do exercício
├── components/             # Componentes reutilizáveis de UI e de features
│   ├── history/            # Modal de exportação do histórico
│   ├── ui/                 # Primitivos de UI com estilo glassmorphism
│   └── workout/            # Barra do cronômetro, banner de treino ativo e gráficos
├── db/                     # Configuração do SQLite, migrações e repositórios
├── hooks/                  # Hooks personalizados (ex.: estado do cronômetro)
├── services/               # Exportação de arquivos e notificações
├── theme/                  # Tokens de design (cores, espaçamentos, raios)
├── types/                  # Modelos de domínio e interfaces TypeScript
├── utils/                  # Lógica de domínio pura (estatísticas, timer, export/import)
└── __tests__/              # Testes unitários
```

## Primeiros Passos

### Pré-requisitos

- Node.js 22 (veja `.tool-versions`)
- npm
- Para desenvolvimento em Android/iOS: Android Studio ou Xcode, ou [Expo Go](https://expo.dev/go) para os recursos compatíveis. Notificações e alguns módulos nativos funcionam melhor com um development build.

### Instalação

```bash
npm install
```

### Executando o aplicativo

```bash
npm start        # Inicia o servidor de desenvolvimento do Expo
npm run android  # Executa no Android
npm run ios      # Executa no iOS
npm run web      # Executa no navegador
```

## Scripts

| Comando                | Descrição                                    |
| ---------------------- | -------------------------------------------- |
| `npm start`            | Inicia o servidor de desenvolvimento do Expo |
| `npm run android`      | Executa o aplicativo no Android              |
| `npm run ios`          | Executa o aplicativo no iOS                  |
| `npm run web`          | Executa o aplicativo na web                  |
| `npm test`             | Executa a suíte de testes (`node:test`)      |
| `npm run typecheck`    | Verifica os tipos com `tsc --noEmit`         |
| `npm run lint`         | Executa o lint com a configuração do Expo    |
| `npm run lint:fix`     | Corrige problemas de lint automaticamente    |
| `npm run format`       | Formata os arquivos com Prettier             |
| `npm run format:check` | Verifica a formatação com Prettier           |

## Testes

```bash
npm test
npm run typecheck
npm run lint
```

A suíte de testes cobre a lógica de domínio principal: estatísticas de exercícios, serialização de sessão ativa, cálculos do cronômetro de descanso, importação/exportação de treinos, geração de CSV do histórico e filtro por período.

## Dados e Privacidade

O OneFit armazena todos os dados em um banco SQLite local (`onefit.db`) no dispositivo. O aplicativo não possui contas de usuário, analytics nem sincronização em nuvem.

## Declaração de Uso de IA

Partes deste projeto — incluindo código, testes e documentação — foram criadas ou aprimoradas com o auxílio de assistentes de programação com IA e modelos de linguagem de grande porte (LLMs), sob supervisão humana.

- Todo resultado auxiliado por IA é revisado, testado e validado pelo mantenedor do projeto antes de ser aceito.
- O mantenedor permanece responsável pela correção, segurança, licenciamento e manutenção do código.
- As ferramentas de IA são usadas apenas como apoio ao desenvolvimento; o aplicativo OneFit não envia dados do usuário a serviços de IA em tempo de execução.

## Licença

Este projeto é distribuído sob a Licença MIT. Consulte [LICENSE](./LICENSE) para mais detalhes.

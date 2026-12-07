# Diagrama de Classes (domínio)

```mermaid
classDiagram
  class Usuario {
    +int id
    +string nome
    +string login
    +bool ehGestor
    +autenticar(senha) bool
  }
  class Guiche {
    +int numero
    +bool ativo
  }
  class Senha {
    +long id
    +string numero
    +TipoSenha tipo
    +int sequencia
    +EstadoSenha estado
    +datetime emitidaEm
    +datetime descartadaEm
  }
  class Atendimento {
    +long id
    +int guicheNumero
    +datetime inicioEm
    +datetime fimEm
  }
  class Chamada {
    +long id
    +int ordem
    +int guicheNumero
    +datetime em
  }
  class TipoSenha {
    <<enumeration>>
    SP
    SG
    SE
  }
  class EstadoSenha {
    <<enumeration>>
    EMITIDA
    AGUARDANDO
    CHAMADA
    CHAMADA_NOVAMENTE
    EM_ATENDIMENTO
    ATENDIDA
    NAO_COMPARECEU
  }
  class ServicoFila {
    +emitirSenha(tipo) Senha
    +chamarProxima(usuario, guiche) Senha
    +chamarNovamente(senhaId) Senha
    +iniciarAtendimento(senhaId)
    +finalizarAtendimento(senhaId)
    +registrarNaoComparecimento(senhaId)
    +descartarSenhasPendentes()
  }
  class ServicoRelatorios {
    +relatorioDiario(data)
    +relatorioMensal(mes)
  }

  Usuario "1" --> "*" Atendimento : realiza
  Senha "1" --> "0..1" Atendimento : gera
  Atendimento "1" --> "1..2" Chamada : possui
  Senha --> TipoSenha
  Senha --> EstadoSenha
  ServicoFila ..> Senha
  ServicoFila ..> Atendimento
  ServicoRelatorios ..> Senha
```

Camadas do backend: `domain` (regras puras: fila, estados, numeração, expediente, tempos, relatórios), `services` (acesso ao banco) e `routes` (API REST).

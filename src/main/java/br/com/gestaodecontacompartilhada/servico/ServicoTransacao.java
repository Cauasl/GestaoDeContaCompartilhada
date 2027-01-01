package br.com.gestaodecontacompartilhada.servico;

import br.com.gestaodecontacompartilhada.database.modelo.ClienteModelo;
import br.com.gestaodecontacompartilhada.database.modelo.TransacaoModelo;
import br.com.gestaodecontacompartilhada.database.repositorio.IRepositorioTransacao;
import br.com.gestaodecontacompartilhada.dto.cliente.ClienteSaldoResponseDTO;
import br.com.gestaodecontacompartilhada.dto.transacao.TransacaoRequestDTO;
import br.com.gestaodecontacompartilhada.dto.transacao.TransacaoResponseDTO;
import br.com.gestaodecontacompartilhada.handler.excecoes.ExcecaoDataInvalida;
import br.com.gestaodecontacompartilhada.handler.excecoes.ExcecaoRegistroNaoEncontrado;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ServicoTransacao {
    private final IRepositorioTransacao repositorioTransacao;
    private final ServicoCliente servicoCliente;

    //BUSCA
    public List<TransacaoResponseDTO> listarTodasTransacoes() {
        return TransacaoResponseDTO.modelParaDTO(repositorioTransacao.findAll());
    }

    public List<TransacaoResponseDTO> listarTransacoesPorCliente(Integer id) {
        if(!servicoCliente.existeClientePorId(id)) throw new ExcecaoRegistroNaoEncontrado("Cliente não encontrado");
        return TransacaoResponseDTO.modelParaDTO(repositorioTransacao.findByClienteId(id));
    }

    public ClienteSaldoResponseDTO pegarSaldoCliente(Integer id) {
        ClienteModelo cliente = servicoCliente.buscarClientePorId(id);
        return new ClienteSaldoResponseDTO(
                cliente.getId(),
                repositorioTransacao.pegarSaldoCliente(cliente.getId())
        );
    }

    public BigDecimal pegarSaldoConta() {
        return repositorioTransacao.pegarSaldoConta();
    }

    public List<TransacaoResponseDTO> listarTransacoesClientePorData(Integer id, LocalDate dataInicial, LocalDate dataFinal) {
        if(!servicoCliente.existeClientePorId(id)) throw new ExcecaoRegistroNaoEncontrado("Cliente não encontrado");

        LocalDateTime conversaoDataInicial = dataInicial.atStartOfDay();
        LocalDateTime conversaoDataFinal;
        if(dataFinal == null) {
            conversaoDataFinal = dataInicial.atStartOfDay().plusDays(1);
        }else {
            if(dataFinal.isBefore(dataInicial)) throw new ExcecaoDataInvalida("Data final não pode ser anterior a data inicial");
            conversaoDataFinal = dataFinal.atStartOfDay().plusDays(1);
        }

        return TransacaoResponseDTO.modelParaDTO(
                repositorioTransacao.listarTransacoesClientePorData(id, conversaoDataInicial, conversaoDataFinal)
        );
    }

    //CRIAR
    public TransacaoResponseDTO novaTransacao(TransacaoRequestDTO transacaoRequestDTO) {
        TransacaoModelo transacao = repositorioTransacao.save(TransacaoModelo.builder()
                .cliente(servicoCliente.buscarClientePorId(transacaoRequestDTO.idCliente()))
                .valor(transacaoRequestDTO.valor())
                .descricao(transacaoRequestDTO.descricao())
                .build()
        );
        return TransacaoResponseDTO.modelParaDTO(transacao);
    }

    //ALTERAR
    public TransacaoResponseDTO alterarTransacao(Integer id, TransacaoRequestDTO transacaoRequestDTO) {
        TransacaoModelo transacao = repositorioTransacao.findById(id).orElseThrow(() -> new ExcecaoRegistroNaoEncontrado("Transação não encontrada"));

        transacao.setValor(transacaoRequestDTO.valor() == null ? transacao.getValor() : transacaoRequestDTO.valor());
        transacao.setDescricao(transacaoRequestDTO.descricao() == null ? transacao.getDescricao() : transacaoRequestDTO.descricao());

        repositorioTransacao.save(transacao);
        return TransacaoResponseDTO.modelParaDTO(transacao);
    }

    //DELETAR
    public void deletarTransacao(Integer id) {
        if (repositorioTransacao.existsById(id)) {
            repositorioTransacao.deleteById(id);
        }else {
            throw new ExcecaoRegistroNaoEncontrado();
        }
    }
}

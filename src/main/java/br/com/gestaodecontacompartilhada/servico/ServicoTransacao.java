package br.com.gestaodecontacompartilhada.servico;

import br.com.gestaodecontacompartilhada.database.modelo.ClienteModelo;
import br.com.gestaodecontacompartilhada.database.modelo.TransacaoModelo;
import br.com.gestaodecontacompartilhada.database.repositorio.IRepositorioCliente;
import br.com.gestaodecontacompartilhada.database.repositorio.IRepositorioTransacao;
import br.com.gestaodecontacompartilhada.dto.cliente.ClienteResponseDTO;
import br.com.gestaodecontacompartilhada.dto.transacao.TransacaoRequestDTO;
import br.com.gestaodecontacompartilhada.dto.transacao.TransacaoResponseDTO;
import br.com.gestaodecontacompartilhada.handler.execoes.ExcecaoRegistroNaoEncontrado;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ServicoTransacao {
    private final IRepositorioTransacao repositorioTransacao;
    private final IRepositorioCliente repositorioCliente;

    private ClienteModelo buscarClientePorId(Integer id) {
        return repositorioCliente.findById(id).orElseThrow(() -> new ExcecaoRegistroNaoEncontrado("Cliente não encontrado"));
    }

    public List<TransacaoResponseDTO> pegarTodosTransacoes() {
        List<TransacaoModelo> transacoes = repositorioTransacao.findAll();
        List<TransacaoResponseDTO> transacoesDTO = new ArrayList<>();
        for (TransacaoModelo transacaoModelo : transacoes) {
            transacoesDTO.add(new TransacaoResponseDTO(
                    transacaoModelo.getId(),
                    transacaoModelo.getCliente().getId(),
                    transacaoModelo.getValor(),
                    transacaoModelo.getDescricao(),
                    transacaoModelo.getDataCriacao()
            ));
        }

        return transacoesDTO;
    }

    public List<TransacaoResponseDTO> pegarTodosTransacoesPorCliente(Integer id) {
        List<TransacaoModelo> transacoes = repositorioTransacao.findByClienteId(id);
        List<TransacaoResponseDTO> transacoesDTO = new ArrayList<>();
        for (TransacaoModelo transacaoModelo : transacoes) {
            transacoesDTO.add(new TransacaoResponseDTO(
                    transacaoModelo.getId(),
                    transacaoModelo.getCliente().getId(),
                    transacaoModelo.getValor(),
                    transacaoModelo.getDescricao(),
                    transacaoModelo.getDataCriacao()
            ));
        }

        return transacoesDTO;
    }

    public TransacaoResponseDTO novaTransacao(TransacaoRequestDTO transacaoRequestDTO) {
        TransacaoModelo transacao = repositorioTransacao.save(TransacaoModelo.builder()
                .cliente(buscarClientePorId(transacaoRequestDTO.idCliente()))
                .valor(transacaoRequestDTO.valor())
                .descricao(transacaoRequestDTO.descricao())
                .build()
        );
        return new TransacaoResponseDTO(
                transacao.getId(),
                transacao.getCliente().getId(),
                transacao.getValor(),
                transacao.getDescricao(),
                transacao.getDataCriacao());
    }

    public TransacaoResponseDTO alterarTransacao(Integer id, TransacaoRequestDTO transacaoRequestDTO) {
        TransacaoModelo transacao = repositorioTransacao.findById(id).orElseThrow(() -> new ExcecaoRegistroNaoEncontrado("Transação não encontrada"));

        transacao.setValor(transacaoRequestDTO.valor() == null ? transacao.getValor() : transacaoRequestDTO.valor());
        transacao.setDescricao(transacaoRequestDTO.descricao() == null ? transacao.getDescricao() : transacaoRequestDTO.descricao());

        repositorioTransacao.save(transacao);
        return new TransacaoResponseDTO(
                transacao.getId(),
                transacao.getCliente().getId(),
                transacao.getValor(),
                transacao.getDescricao(),
                transacao.getDataCriacao());
    }

    public ClienteResponseDTO pegarSaldoCliente(Integer id) {
        ClienteModelo cliente = buscarClientePorId(id);
        return new ClienteResponseDTO(
                cliente.getId(),
                repositorioTransacao.pegarSaldoCliente(cliente.getId())
        );
    }

    public BigDecimal pegarSaldoConta() {
        return repositorioTransacao.pegarSaldoConta();
    }

    public void deletarTransacao(Integer id) {
        repositorioTransacao.deleteById(id);
    }
}

package br.com.gestaodecontacompartilhada.controle;

import br.com.gestaodecontacompartilhada.dto.transacao.TransacaoRequestDTO;
import br.com.gestaodecontacompartilhada.dto.transacao.TransacaoResponseDTO;
import br.com.gestaodecontacompartilhada.servico.ServicoTransacao;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/v1/transacoes")
@RequiredArgsConstructor
public class ControleTransacoes {
    private final ServicoTransacao servicoTransacao;

    //END-POINTS DE CRIAÇÃO
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TransacaoResponseDTO novaTransacao(@Valid @RequestBody TransacaoRequestDTO transacaoRequestDTO) {
        return servicoTransacao.novaTransacao(transacaoRequestDTO);
    }

    //END-POINT DE ALTERAÇÃO
    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    public TransacaoResponseDTO alterarTransacao(@PathVariable Integer id, @RequestBody TransacaoRequestDTO transacaoRequestDTO) {
        return servicoTransacao.alterarTransacao(id, transacaoRequestDTO);
    }

    //END-POINT DE EXCLUSÃO
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluirTransacao(@PathVariable @Valid @Positive Integer id) {
        servicoTransacao.deletarTransacao(id);
    }

    //END-POINTS DE BUSCA
    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<TransacaoResponseDTO> pegarTodosTransacoes() {
        return servicoTransacao.listarTodasTransacoes();
    }

    @GetMapping("/cliente/{id}")
    @ResponseStatus(HttpStatus.OK)
    public List<TransacaoResponseDTO> listarTransacoesPorCliente(@PathVariable @Valid @Positive Integer id) {
        return servicoTransacao.listarTransacoesPorCliente(id);
    }

    @GetMapping("/cliente/{id}/filtro")
    @ResponseStatus(HttpStatus.OK)
    public List<TransacaoResponseDTO> listarTransacoesClientePorData(
            @PathVariable @Valid @Positive Integer id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicial,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFinal) {
        return servicoTransacao.listarTransacoesClientePorData(id, dataInicial, dataFinal);
    }

    @GetMapping("/saldoconta")
    @ResponseStatus(HttpStatus.OK)
    public BigDecimal pegarSaldoConta() {
        return servicoTransacao.pegarSaldoConta();
    }

}

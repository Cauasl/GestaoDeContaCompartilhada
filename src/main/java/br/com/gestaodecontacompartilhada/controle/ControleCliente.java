package br.com.gestaodecontacompartilhada.controle;

import br.com.gestaodecontacompartilhada.database.modelo.ClienteModelo;
import br.com.gestaodecontacompartilhada.dto.cliente.ClienteSaldoResponseDTO;
import br.com.gestaodecontacompartilhada.servico.ServicoCliente;
import br.com.gestaodecontacompartilhada.servico.ServicoTransacao;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/v1/cliente")
public class ControleCliente {
    private final ServicoCliente servicoCliente;
    private final ServicoTransacao servicoTransacao;

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<ClienteModelo> listarCliente() {
        return servicoCliente.listarCliente();
    }

    @GetMapping("/{id}/saldo")
    @ResponseStatus(HttpStatus.OK)
    public ClienteSaldoResponseDTO pegarSaldoPorCliente(@PathVariable @Valid @Positive Integer id) {
        return servicoTransacao.pegarSaldoCliente(id);
    }
}

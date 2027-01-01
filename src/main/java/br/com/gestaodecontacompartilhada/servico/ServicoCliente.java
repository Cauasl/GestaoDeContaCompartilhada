package br.com.gestaodecontacompartilhada.servico;

import br.com.gestaodecontacompartilhada.database.modelo.ClienteModelo;
import br.com.gestaodecontacompartilhada.database.repositorio.IRepositorioCliente;
import br.com.gestaodecontacompartilhada.handler.excecoes.ExcecaoRegistroNaoEncontrado;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@RequiredArgsConstructor
@Service
public class ServicoCliente {
    private final IRepositorioCliente repositorio;

    public List<ClienteModelo> listarCliente() {
        return repositorio.findAll();
    }

    public ClienteModelo buscarClientePorId(Integer id) {
        return repositorio.findById(id).orElseThrow(() -> new ExcecaoRegistroNaoEncontrado("Cliente não encontrado"));
    }

    public boolean existeClientePorId(Integer id) {
        return repositorio.existsById(id);
    }
}

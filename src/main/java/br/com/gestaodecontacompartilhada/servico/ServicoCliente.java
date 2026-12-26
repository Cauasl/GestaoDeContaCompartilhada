package br.com.gestaodecontacompartilhada.servico;

import br.com.gestaodecontacompartilhada.database.modelo.ClienteModelo;
import br.com.gestaodecontacompartilhada.database.repositorio.IRepositorioCliente;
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
}

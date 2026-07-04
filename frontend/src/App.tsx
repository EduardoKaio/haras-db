import { Route, Routes } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { RequireAuth, RequireRole } from "./auth/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { HomePage } from "./pages/HomePage";
import { PessoasListPage } from "./pages/PessoasListPage";
import { PessoaFormPage } from "./pages/PessoaFormPage";
import { MedicosVeterinariosListPage } from "./pages/MedicosVeterinariosListPage";
import { MedicoVeterinarioFormPage } from "./pages/MedicoVeterinarioFormPage";
import { ColaboradoresListPage } from "./pages/ColaboradoresListPage";
import { ColaboradorFormPage } from "./pages/ColaboradorFormPage";
import { ContratosListPage } from "./pages/ContratosListPage";
import { ContratoFormPage } from "./pages/ContratoFormPage";
import { EquinosListPage } from "./pages/EquinosListPage";
import { EquinoFormPage } from "./pages/EquinoFormPage";
import { ProprietariosListPage } from "./pages/ProprietariosListPage";
import { ProprietarioFormPage } from "./pages/ProprietarioFormPage";
import { TratadoresListPage } from "./pages/TratadoresListPage";
import { TratadorFormPage } from "./pages/TratadorFormPage";
import { LimpezasListPage } from "./pages/LimpezasListPage";
import { LimpezaFormPage } from "./pages/LimpezaFormPage";
import { ItensEstoqueListPage } from "./pages/ItensEstoqueListPage";
import { ItemEstoqueFormPage } from "./pages/ItemEstoqueFormPage";
import { MovimentacoesListPage } from "./pages/MovimentacoesListPage";
import { MovimentacaoFormPage } from "./pages/MovimentacaoFormPage";
import { AlimentacoesListPage } from "./pages/AlimentacoesListPage";
import { AlimentacaoFormPage } from "./pages/AlimentacaoFormPage";
import { AtendimentosListPage } from "./pages/AtendimentosListPage";
import { AtendimentoFormPage } from "./pages/AtendimentoFormPage";
import { TreinadoresListPage } from "./pages/TreinadoresListPage";
import { TreinadorFormPage } from "./pages/TreinadorFormPage";
import { CompetidoresListPage } from "./pages/CompetidoresListPage";
import { CompetidorFormPage } from "./pages/CompetidorFormPage";
import { TreinosListPage } from "./pages/TreinosListPage";
import { TreinoFormPage } from "./pages/TreinoFormPage";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<HomePage />} />

        <Route element={<RequireRole role="GERENTE" redirect="/" />}>
          <Route path="/pessoas" element={<PessoasListPage />} />
          <Route path="/pessoas/novo" element={<PessoaFormPage />} />
          <Route path="/pessoas/:id/editar" element={<PessoaFormPage />} />

          <Route path="/medicos-veterinarios" element={<MedicosVeterinariosListPage />} />
          <Route path="/medicos-veterinarios/novo" element={<MedicoVeterinarioFormPage />} />
          <Route path="/medicos-veterinarios/:idPessoa/editar" element={<MedicoVeterinarioFormPage />} />

          <Route path="/colaboradores" element={<ColaboradoresListPage />} />
          <Route path="/colaboradores/novo" element={<ColaboradorFormPage />} />

          <Route path="/contratos" element={<ContratosListPage />} />
          <Route path="/contratos/novo" element={<ContratoFormPage />} />
          <Route path="/contratos/:id/editar" element={<ContratoFormPage />} />

          <Route path="/equinos" element={<EquinosListPage />} />
          <Route path="/equinos/novo" element={<EquinoFormPage />} />
          <Route path="/equinos/:id/editar" element={<EquinoFormPage />} />

          <Route path="/proprietarios" element={<ProprietariosListPage />} />
          <Route path="/proprietarios/novo" element={<ProprietarioFormPage />} />
          <Route path="/proprietarios/:idPessoa" element={<ProprietarioFormPage />} />

          <Route path="/tratadores" element={<TratadoresListPage />} />
          <Route path="/tratadores/novo" element={<TratadorFormPage />} />

          <Route path="/treinadores" element={<TreinadoresListPage />} />
          <Route path="/treinadores/novo" element={<TreinadorFormPage />} />

          <Route path="/competidores" element={<CompetidoresListPage />} />
          <Route path="/competidores/novo" element={<CompetidorFormPage />} />
        </Route>

        <Route element={<RequireRole anyOf={["GERENTE", "TRATADOR"]} redirect="/" />}>
          <Route path="/limpezas" element={<LimpezasListPage />} />
        </Route>
        <Route
          path="/limpezas/nova"
          element={
            <RequireRole role="TRATADOR" redirect="/limpezas">
              <LimpezaFormPage />
            </RequireRole>
          }
        />

        <Route path="/itens-estoque" element={<ItensEstoqueListPage />} />
        <Route
          path="/itens-estoque/novo"
          element={
            <RequireRole role="GERENTE" redirect="/itens-estoque">
              <ItemEstoqueFormPage />
            </RequireRole>
          }
        />
        <Route
          path="/itens-estoque/:id/editar"
          element={
            <RequireRole role="GERENTE" redirect="/itens-estoque">
              <ItemEstoqueFormPage />
            </RequireRole>
          }
        />

        <Route path="/movimentacoes" element={<MovimentacoesListPage />} />
        <Route path="/movimentacoes/nova" element={<MovimentacaoFormPage />} />

        <Route path="/alimentacoes" element={<AlimentacoesListPage />} />
        <Route path="/alimentacoes/nova" element={<AlimentacaoFormPage />} />

        <Route element={<RequireRole anyOf={["GERENTE", "VETERINARIO"]} redirect="/" />}>
          <Route path="/atendimentos" element={<AtendimentosListPage />} />
        </Route>
        <Route
          path="/atendimentos/novo"
          element={
            <RequireRole anyOf={["GERENTE", "VETERINARIO"]} redirect="/atendimentos">
              <AtendimentoFormPage />
            </RequireRole>
          }
        />
        <Route
          path="/atendimentos/:id/editar"
          element={
            <RequireRole anyOf={["GERENTE", "VETERINARIO"]} redirect="/atendimentos">
              <AtendimentoFormPage />
            </RequireRole>
          }
        />

        <Route element={<RequireRole anyOf={["GERENTE", "TREINADOR"]} redirect="/" />}>
          <Route path="/treinos" element={<TreinosListPage />} />
        </Route>
        <Route
          path="/treinos/novo"
          element={
            <RequireRole anyOf={["GERENTE", "TREINADOR"]} redirect="/treinos">
              <TreinoFormPage />
            </RequireRole>
          }
        />
        <Route
          path="/treinos/:id/editar"
          element={
            <RequireRole anyOf={["GERENTE", "TREINADOR"]} redirect="/treinos">
              <TreinoFormPage />
            </RequireRole>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;

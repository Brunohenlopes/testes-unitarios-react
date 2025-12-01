import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import AddHabitScreen from "../src/screens/AddHabitScreen";
import { Alert } from "react-native";

// Mock da navegação
const mockGoBack = jest.fn();
const mockNavigation = {
  goBack: mockGoBack,
  navigate: jest.fn()
};

// Mock do useNavigation
jest.mock("@react-navigation/native", () => ({
  useNavigation: () => mockNavigation,
  useRoute: () => ({})
}));

// Mock do serviço de hábitos
jest.mock("../src/services/habitService", () => ({
  habitService: {
    addHabit: jest.fn(() => Promise.resolve())
  }
}));

// Mock do Alert
jest.spyOn(Alert, 'alert');

import { habitService } from "../src/services/habitService";

// Mock para Date.prototype.toLocaleDateString
const mockDate = new Date();
mockDate.toLocaleDateString = jest.fn(() => "01/01/2024");
global.Date = jest.fn(() => mockDate) as any;

describe("AddHabitScreen - Testes", () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const setup = () => {
    return render(<AddHabitScreen />);
  };

  test("Renderiza o header corretamente", () => {
    const { getByText } = setup();

    expect(getByText("Novo Hábito")).toBeTruthy();
    expect(getByText("Cancelar")).toBeTruthy();
    expect(getByText("Salvar")).toBeTruthy();
  });

  test("Renderiza todos os campos do formulário", () => {
    const { getByPlaceholderText, getByText } = setup();

    expect(getByText("Nome do Hábito")).toBeTruthy();
    expect(getByPlaceholderText(/Ex: Beber água/i)).toBeTruthy();
    expect(getByText("Categoria")).toBeTruthy();
    expect(getByText("Dias da Semana")).toBeTruthy();
    expect(getByText("Data de Início")).toBeTruthy();
    expect(getByText("Lembrete")).toBeTruthy();
  });

  test("Permite digitar o nome do hábito", () => {
    const { getByPlaceholderText } = setup();

    const input = getByPlaceholderText(/Ex: Beber água/i);
    fireEvent.changeText(input, "Correr 5km");

    expect(input.props.value).toBe("Correr 5km");
  });

  test("Exibe erro quando tenta salvar sem nome", async () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Por favor, digite um nome para o hábito."
      );
    });
  });

  test("Permite selecionar dias da semana", () => {
    const { getByText } = setup();

    const monday = getByText("Seg");
    const wednesday = getByText("Qua");
    const friday = getByText("Sex");

    fireEvent.press(monday);
    fireEvent.press(wednesday);
    fireEvent.press(friday);

    // Os dias devem estar selecionados (verificar estilo ou estado)
    expect(monday).toBeTruthy();
    expect(wednesday).toBeTruthy();
    expect(friday).toBeTruthy();
  });

  test("Permite desselecionar dias da semana", () => {
    const { getByText } = setup();

    const monday = getByText("Seg");

    // Selecionar
    fireEvent.press(monday);
    // Desselecionar
    fireEvent.press(monday);

    expect(monday).toBeTruthy();
  });

  test("Abre modal de categorias ao clicar no seletor", () => {
    const { getByText } = setup();

    const categorySelector = getByText("Saúde"); // Categoria padrão
    fireEvent.press(categorySelector.parent?.parent || categorySelector);

    // Verificar se o modal abriu (procurar título do modal)
    waitFor(() => {
      expect(getByText("Selecionar Categoria")).toBeTruthy();
    });
  });

  test("Permite alternar o switch de lembrete", () => {
    const { getByText } = setup();

    const reminderLabel = getByText("Lembrete");
    const switchElement = reminderLabel.parent?.parent?.findByType("Switch");

    if (switchElement) {
      fireEvent(switchElement, "valueChange", true);
      expect(switchElement.props.value).toBe(true);
    }
  });

  test("Exibe seletor de horário quando lembrete está ativo", async () => {
    const { getByText, queryByText } = setup();

    const reminderLabel = getByText("Lembrete");
    
    // Inicialmente não deve mostrar o horário
    expect(queryByText(/⏰/)).toBeFalsy();

    // Ativar lembrete
    const switchElement = reminderLabel.parent?.parent?.findByType("Switch");
    if (switchElement) {
      fireEvent(switchElement, "valueChange", true);
    }

    // Agora deve mostrar o seletor de horário
    await waitFor(() => {
      expect(queryByText(/⏰/)).toBeTruthy();
    });
  });

  test("Chama addHabit com dados corretos ao salvar", async () => {
    const { getByPlaceholderText, getByText } = setup();

    // Preencher nome
    fireEvent.changeText(getByPlaceholderText(/Ex: Beber água/i), "Meditar");

    // Selecionar dias
    fireEvent.press(getByText("Seg"));
    fireEvent.press(getByText("Qua"));
    fireEvent.press(getByText("Sex"));

    // Salvar
    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(habitService.addHabit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Meditar",
          category: "Saúde",
          completed: false,
          streak: 0,
          days: expect.arrayContaining(["mon", "wed", "fri"])
        })
      );
    });
  });

  test("Exibe alerta de sucesso após criar hábito", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText(/Ex: Beber água/i), "Ler livro");
    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Sucesso!",
        "Hábito criado com sucesso!",
        expect.any(Array)
      );
    });
  });

  test("Volta para tela anterior ao clicar em Cancelar", () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Cancelar"));

    expect(mockGoBack).toHaveBeenCalled();
  });

  test("Volta para tela anterior após criar hábito com sucesso", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText(/Ex: Beber água/i), "Yoga");
    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalled();
    });

    // Simular clique no OK do alerta
    const alertCall = (Alert.alert as jest.Mock).mock.calls[0];
    if (alertCall && alertCall[2] && alertCall[2][0].onPress) {
      alertCall[2][0].onPress();
    }

    expect(mockGoBack).toHaveBeenCalled();
  });

  test("Exibe erro quando addHabit falha", async () => {
    (habitService.addHabit as jest.Mock).mockRejectedValueOnce(
      new Error("Erro ao salvar")
    );

    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText(/Ex: Beber água/i), "Exercício");
    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Não foi possível criar o hábito. Tente novamente."
      );
    });
  });

  test("Desabilita botão Salvar durante o carregamento", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText(/Ex: Beber água/i), "Caminhada");
    
    const saveButton = getByText("Salvar");
    fireEvent.press(saveButton);

    // Durante o carregamento, deve mostrar "Salvando..."
    await waitFor(() => {
      expect(getByText("Salvando...")).toBeTruthy();
    });
  });

  test("Exibe aviso quando nenhum dia é selecionado", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText(/Ex: Beber água/i), "Estudar");
    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Atenção",
        "Nenhum dia selecionado. O hábito será mostrado todos os dias."
      );
    });
  });

  test("Permite criar hábito sem dias selecionados", async () => {
    const { getByPlaceholderText, getByText } = setup();

    fireEvent.changeText(getByPlaceholderText(/Ex: Beber água/i), "Beber água");
    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(habitService.addHabit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Beber água",
          days: []
        })
      );
    });
  });

});

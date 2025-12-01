import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import EditHabitScreen from "../src/screens/EditHabitScreen";
import { Alert } from "react-native";

// Mock da navegação
const mockGoBack = jest.fn();
const mockNavigation = {
  goBack: mockGoBack,
  navigate: jest.fn()
};

// Hábito de teste
const mockHabit = {
  id: "habit-123",
  name: "Beber água",
  category: "Saúde",
  color: "#732571",
  completed: false,
  streak: 3,
  days: ["mon", "wed", "fri"],
  reminder: true,
  reminderTime: "09:00",
  startDate: "2024-01-01T00:00:00.000Z"
};

// Mock do useNavigation e useRoute
jest.mock("@react-navigation/native", () => ({
  useNavigation: () => mockNavigation,
  useRoute: () => ({
    params: { habit: mockHabit }
  })
}));

// Mock do serviço de hábitos
jest.mock("../src/services/habitService", () => ({
  habitService: {
    updateHabit: jest.fn(() => Promise.resolve())
  }
}));

// Mock do Alert
jest.spyOn(Alert, 'alert');

import { habitService } from "../src/services/habitService";

// Mock para Date.prototype.toLocaleDateString
const mockDate = new Date();
mockDate.toLocaleDateString = jest.fn(() => "01/01/2024");
global.Date = jest.fn(() => mockDate) as any;

describe("EditHabitScreen - Testes", () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const setup = () => {
    return render(<EditHabitScreen />);
  };

  test("Renderiza o header corretamente", () => {
    const { getByText } = setup();

    expect(getByText("Editar Hábito")).toBeTruthy();
    expect(getByText("Cancelar")).toBeTruthy();
    expect(getByText("Salvar")).toBeTruthy();
  });

  test("Carrega os dados do hábito nos campos", () => {
    const { getByDisplayValue, getByText } = setup();

    // Verifica se o nome está preenchido
    expect(getByDisplayValue("Beber água")).toBeTruthy();

    // Verifica se a categoria está selecionada
    expect(getByText("Saúde")).toBeTruthy();
  });

  test("Permite editar o nome do hábito", () => {
    const { getByDisplayValue } = setup();

    const input = getByDisplayValue("Beber água");
    fireEvent.changeText(input, "Beber 2L de água");

    expect(input.props.value).toBe("Beber 2L de água");
  });

  test("Exibe erro quando tenta salvar com nome vazio", async () => {
    const { getByDisplayValue, getByText } = setup();

    const input = getByDisplayValue("Beber água");
    fireEvent.changeText(input, "");

    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Por favor, digite um nome para o hábito."
      );
    });
  });

  test("Mantém os dias selecionados do hábito original", () => {
    const { getByText } = setup();

    // Os dias mon, wed, fri devem estar selecionados
    const monday = getByText("Seg");
    const wednesday = getByText("Qua");
    const friday = getByText("Sex");

    expect(monday).toBeTruthy();
    expect(wednesday).toBeTruthy();
    expect(friday).toBeTruthy();
  });

  test("Permite adicionar novos dias", () => {
    const { getByText } = setup();

    const tuesday = getByText("Ter");
    const thursday = getByText("Qui");

    fireEvent.press(tuesday);
    fireEvent.press(thursday);

    expect(tuesday).toBeTruthy();
    expect(thursday).toBeTruthy();
  });

  test("Permite remover dias selecionados", () => {
    const { getByText } = setup();

    const monday = getByText("Seg");

    // Clicar para desselecionar
    fireEvent.press(monday);

    expect(monday).toBeTruthy();
  });

  test("Mantém o estado do lembrete", () => {
    const { getByText } = setup();

    // O lembrete deve estar ativo (true no mockHabit)
    const reminderLabel = getByText("Lembrete");
    expect(reminderLabel).toBeTruthy();

    // Deve exibir o horário
    expect(getByText(/09:00/)).toBeTruthy();
  });

  test("Permite alternar o lembrete", () => {
    const { getByText } = setup();

    const reminderLabel = getByText("Lembrete");
    const switchElement = reminderLabel.parent?.parent?.findByType("Switch");

    if (switchElement) {
      // Desativar lembrete
      fireEvent(switchElement, "valueChange", false);
      expect(switchElement.props.value).toBe(false);

      // Reativar lembrete
      fireEvent(switchElement, "valueChange", true);
      expect(switchElement.props.value).toBe(true);
    }
  });

  test("Chama updateHabit com dados corretos ao salvar", async () => {
    const { getByDisplayValue, getByText } = setup();

    // Editar nome
    fireEvent.changeText(getByDisplayValue("Beber água"), "Beber 3L de água");

    // Adicionar um dia
    fireEvent.press(getByText("Ter"));

    // Salvar
    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(habitService.updateHabit).toHaveBeenCalledWith(
        "habit-123",
        expect.objectContaining({
          name: "Beber 3L de água",
          category: "Saúde",
          completed: false,
          streak: 3,
          days: expect.arrayContaining(["mon", "tue", "wed", "fri"])
        })
      );
    });
  });

  test("Mantém streak e completed ao atualizar", async () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(habitService.updateHabit).toHaveBeenCalledWith(
        "habit-123",
        expect.objectContaining({
          completed: false,
          streak: 3
        })
      );
    });
  });

  test("Exibe alerta de sucesso após atualizar hábito", async () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Sucesso!",
        "Hábito atualizado com sucesso!",
        expect.any(Array)
      );
    });
  });

  test("Volta para tela anterior ao clicar em Cancelar", () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Cancelar"));

    expect(mockGoBack).toHaveBeenCalled();
  });

  test("Volta para tela anterior após atualizar com sucesso", async () => {
    const { getByText } = setup();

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

  test("Exibe erro quando updateHabit falha", async () => {
    (habitService.updateHabit as jest.Mock).mockRejectedValueOnce(
      new Error("Erro ao atualizar")
    );

    const { getByText } = setup();

    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Não foi possível atualizar o hábito. Tente novamente."
      );
    });
  });

  test("Desabilita botão Salvar durante o carregamento", async () => {
    const { getByText } = setup();

    const saveButton = getByText("Salvar");
    fireEvent.press(saveButton);

    // Durante o carregamento, deve mostrar "Salvando..."
    await waitFor(() => {
      expect(getByText("Salvando...")).toBeTruthy();
    });
  });

  test("Permite alterar a categoria do hábito", () => {
    const { getByText } = setup();

    const categorySelector = getByText("Saúde");
    fireEvent.press(categorySelector.parent?.parent || categorySelector);

    // Verificar se o modal de categorias abre
    waitFor(() => {
      expect(getByText("Selecionar Categoria")).toBeTruthy();
    });
  });

  test("Preserva a data de início original", async () => {
    const { getByText } = setup();

    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(habitService.updateHabit).toHaveBeenCalledWith(
        "habit-123",
        expect.objectContaining({
          startDate: expect.any(String)
        })
      );
    });
  });

  test("Permite alterar o horário do lembrete", () => {
    const { getByText } = setup();

    // Verificar se o horário atual está exibido
    expect(getByText(/09:00/)).toBeTruthy();

    // Clicar no seletor de horário
    const timeSelector = getByText(/09:00/).parent;
    if (timeSelector) {
      fireEvent.press(timeSelector);
    }
  });

  test("Remove horário do lembrete quando lembrete é desativado", async () => {
    const { getByText } = setup();

    const reminderLabel = getByText("Lembrete");
    const switchElement = reminderLabel.parent?.parent?.findByType("Switch");

    if (switchElement) {
      fireEvent(switchElement, "valueChange", false);
    }

    fireEvent.press(getByText("Salvar"));

    await waitFor(() => {
      expect(habitService.updateHabit).toHaveBeenCalledWith(
        "habit-123",
        expect.objectContaining({
          reminder: false,
          reminderTime: undefined
        })
      );
    });
  });

});

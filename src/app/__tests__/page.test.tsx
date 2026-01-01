import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Home from "../page";

describe("Home (TODO List)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(null);
  });

  describe("初期表示", () => {
    it("タイトルが表示される", () => {
      render(<Home />);
      expect(screen.getByText("TODO List")).toBeInTheDocument();
    });

    it("入力フォームが表示される", () => {
      render(<Home />);
      expect(
        screen.getByPlaceholderText("新しいタスクを入力...")
      ).toBeInTheDocument();
    });

    it("追加ボタンが表示される", () => {
      render(<Home />);
      expect(screen.getByRole("button", { name: "追加" })).toBeInTheDocument();
    });

    it("タスクがない場合はメッセージが表示される", () => {
      render(<Home />);
      expect(screen.getByText("タスクがありません")).toBeInTheDocument();
    });
  });

  describe("TODO追加", () => {
    it("入力してボタンをクリックするとTODOが追加される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "テストタスク");
      await user.click(addButton);

      expect(screen.getByText("テストタスク")).toBeInTheDocument();
      expect(screen.queryByText("タスクがありません")).not.toBeInTheDocument();
    });

    it("入力してEnterキーを押すとTODOが追加される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");

      await user.type(input, "Enterで追加{enter}");

      expect(screen.getByText("Enterで追加")).toBeInTheDocument();
    });

    it("空の入力では追加されない", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const addButton = screen.getByRole("button", { name: "追加" });
      await user.click(addButton);

      expect(screen.getByText("タスクがありません")).toBeInTheDocument();
    });

    it("スペースのみの入力では追加されない", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "   ");
      await user.click(addButton);

      expect(screen.getByText("タスクがありません")).toBeInTheDocument();
    });

    it("追加後に入力フィールドがクリアされる", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "テストタスク");
      await user.click(addButton);

      expect(input).toHaveValue("");
    });

    it("入力の前後スペースがトリムされる", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "  トリムテスト  ");
      await user.click(addButton);

      expect(screen.getByText("トリムテスト")).toBeInTheDocument();
      expect(screen.queryByText("  トリムテスト  ")).not.toBeInTheDocument();
    });
  });

  describe("TODO完了/未完了の切り替え", () => {
    it("チェックボックスをクリックすると完了状態が切り替わる", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "テストタスク");
      await user.click(addButton);

      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).not.toBeChecked();

      await user.click(checkbox);
      expect(checkbox).toBeChecked();

      await user.click(checkbox);
      expect(checkbox).not.toBeChecked();
    });

    it("完了したタスクにline-throughスタイルが適用される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "スタイルテスト");
      await user.click(addButton);

      const taskText = screen.getByText("スタイルテスト");
      expect(taskText).not.toHaveClass("line-through");

      const checkbox = screen.getByRole("checkbox");
      await user.click(checkbox);

      expect(taskText).toHaveClass("line-through");
    });

    it("未完了に戻すとline-throughスタイルが解除される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "スタイルテスト");
      await user.click(addButton);

      const checkbox = screen.getByRole("checkbox");
      await user.click(checkbox);

      const taskText = screen.getByText("スタイルテスト");
      expect(taskText).toHaveClass("line-through");

      await user.click(checkbox);
      expect(taskText).not.toHaveClass("line-through");
    });
  });

  describe("TODO削除", () => {
    it("削除ボタンをクリックするとTODOが削除される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "削除するタスク");
      await user.click(addButton);

      expect(screen.getByText("削除するタスク")).toBeInTheDocument();

      const deleteButton = screen.getByRole("button", { name: "削除" });
      await user.click(deleteButton);

      expect(screen.queryByText("削除するタスク")).not.toBeInTheDocument();
      expect(screen.getByText("タスクがありません")).toBeInTheDocument();
    });

    it("複数タスクから特定のタスクのみが削除される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "タスクA");
      await user.click(addButton);
      await user.type(input, "タスクB");
      await user.click(addButton);
      await user.type(input, "タスクC");
      await user.click(addButton);

      expect(screen.getByText("タスクA")).toBeInTheDocument();
      expect(screen.getByText("タスクB")).toBeInTheDocument();
      expect(screen.getByText("タスクC")).toBeInTheDocument();

      const deleteButtons = screen.getAllByRole("button", { name: "削除" });
      await user.click(deleteButtons[1]); // タスクBを削除

      expect(screen.getByText("タスクA")).toBeInTheDocument();
      expect(screen.queryByText("タスクB")).not.toBeInTheDocument();
      expect(screen.getByText("タスクC")).toBeInTheDocument();
      expect(screen.getByText("完了: 0 / 2")).toBeInTheDocument();
    });
  });

  describe("統計表示", () => {
    it("タスクがあるとき進捗が表示される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "タスク1");
      await user.click(addButton);

      expect(screen.getByText("完了: 0 / 1")).toBeInTheDocument();
    });

    it("タスクを完了すると進捗が更新される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "タスク1");
      await user.click(addButton);

      const checkbox = screen.getByRole("checkbox");
      await user.click(checkbox);

      expect(screen.getByText("完了: 1 / 1")).toBeInTheDocument();
    });

    it("複数タスクの進捗が正しく表示される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "タスク1");
      await user.click(addButton);
      await user.type(input, "タスク2");
      await user.click(addButton);
      await user.type(input, "タスク3");
      await user.click(addButton);

      expect(screen.getByText("完了: 0 / 3")).toBeInTheDocument();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[0]);
      await user.click(checkboxes[1]);

      expect(screen.getByText("完了: 2 / 3")).toBeInTheDocument();
    });

    it("完了済みタスクを削除すると統計が正しく更新される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "タスク1");
      await user.click(addButton);
      await user.type(input, "タスク2");
      await user.click(addButton);

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[0]); // タスク1を完了

      expect(screen.getByText("完了: 1 / 2")).toBeInTheDocument();

      const deleteButtons = screen.getAllByRole("button", { name: "削除" });
      await user.click(deleteButtons[0]); // 完了したタスク1を削除

      expect(screen.getByText("完了: 0 / 1")).toBeInTheDocument();
    });
  });

  describe("ローカルストレージ", () => {
    it("TODOが追加されるとローカルストレージに保存される", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "保存タスク");
      await user.click(addButton);

      expect(localStorage.setItem).toHaveBeenCalled();
    });

    it("初期化時にローカルストレージから読み込む", () => {
      const savedTodos = JSON.stringify([
        { id: 1, text: "保存済みタスク", completed: false },
      ]);
      (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(
        savedTodos
      );

      render(<Home />);

      expect(localStorage.getItem).toHaveBeenCalledWith("todos");
      expect(screen.getByText("保存済みタスク")).toBeInTheDocument();
    });

    it("ローカルストレージから完了済みタスクを読み込むと完了状態で表示される", () => {
      const savedTodos = JSON.stringify([
        { id: 1, text: "未完了タスク", completed: false },
        { id: 2, text: "完了済みタスク", completed: true },
      ]);
      (localStorage.getItem as ReturnType<typeof vi.fn>).mockReturnValue(
        savedTodos
      );

      render(<Home />);

      const checkboxes = screen.getAllByRole("checkbox");
      expect(checkboxes[0]).not.toBeChecked();
      expect(checkboxes[1]).toBeChecked();

      expect(screen.getByText("完了済みタスク")).toHaveClass("line-through");
      expect(screen.getByText("未完了タスク")).not.toHaveClass("line-through");
      expect(screen.getByText("完了: 1 / 2")).toBeInTheDocument();
    });

    it("ローカルストレージに保存される内容が正しい", async () => {
      const user = userEvent.setup();
      render(<Home />);

      const input = screen.getByPlaceholderText("新しいタスクを入力...");
      const addButton = screen.getByRole("button", { name: "追加" });

      await user.type(input, "新規タスク");
      await user.click(addButton);

      const setItemCalls = (localStorage.setItem as ReturnType<typeof vi.fn>)
        .mock.calls;
      const lastCall = setItemCalls[setItemCalls.length - 1];

      expect(lastCall[0]).toBe("todos");
      const savedData = JSON.parse(lastCall[1]);
      expect(savedData).toHaveLength(1);
      expect(savedData[0].text).toBe("新規タスク");
      expect(savedData[0].completed).toBe(false);
    });
  });
});

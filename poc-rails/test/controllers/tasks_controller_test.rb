require "test_helper"

class TasksControllerTest < ActionDispatch::IntegrationTest
  # GET /tasks
  test "index returns all tasks" do
    get tasks_url
    assert_response :ok
    body = JSON.parse(response.body)
    assert_equal Task.count, body.length
  end

  # GET /tasks/:id
  test "show returns a task" do
    task = tasks(:pending_task)
    get task_url(task)
    assert_response :ok
    body = JSON.parse(response.body)
    assert_equal task.title, body["title"]
    assert_equal "pending", body["status"]
  end

  test "show returns 404 for unknown id" do
    get task_url(id: 0)
    assert_response :not_found
    body = JSON.parse(response.body)
    assert_equal "Task not found", body["error"]
  end

  # POST /tasks
  test "create with valid params returns created task" do
    assert_difference "Task.count", 1 do
      post tasks_url, params: { task: { title: "New task", status: "pending" } }, as: :json
    end
    assert_response :created
    body = JSON.parse(response.body)
    assert_equal "New task", body["title"]
    assert_equal "pending", body["status"]
  end

  test "create with all fields persists correctly" do
    post tasks_url, params: {
      task: {
        title: "Full task",
        description: "Some details",
        status: "in_progress",
        due_date: "2026-12-31"
      }
    }, as: :json
    assert_response :created
    body = JSON.parse(response.body)
    assert_equal "Full task", body["title"]
    assert_equal "in_progress", body["status"]
    assert_equal "2026-12-31", body["due_date"]
  end

  test "create without title returns 422" do
    post tasks_url, params: { task: { description: "No title" } }, as: :json
    assert_response :unprocessable_entity
    body = JSON.parse(response.body)
    assert_includes body["errors"], "Title can't be blank"
  end

  test "create with title exceeding 255 chars returns 422" do
    post tasks_url, params: { task: { title: "a" * 256 } }, as: :json
    assert_response :unprocessable_entity
    body = JSON.parse(response.body)
    assert body["errors"].any? { |e| e.include?("Title") }
  end

  # PATCH /tasks/:id
  test "update with valid params returns updated task" do
    task = tasks(:pending_task)
    patch task_url(task), params: { task: { status: "done" } }, as: :json
    assert_response :ok
    body = JSON.parse(response.body)
    assert_equal "done", body["status"]
  end

  test "update with invalid params returns 422" do
    task = tasks(:pending_task)
    patch task_url(task), params: { task: { title: "" } }, as: :json
    assert_response :unprocessable_entity
    body = JSON.parse(response.body)
    assert_includes body["errors"], "Title can't be blank"
  end

  test "update returns 404 for unknown id" do
    patch task_url(id: 0), params: { task: { title: "Ghost" } }, as: :json
    assert_response :not_found
  end

  # DELETE /tasks/:id
  test "destroy removes the task" do
    task = tasks(:done_task)
    assert_difference "Task.count", -1 do
      delete task_url(task)
    end
    assert_response :no_content
  end

  test "destroy returns 404 for unknown id" do
    delete task_url(id: 0)
    assert_response :not_found
  end
end

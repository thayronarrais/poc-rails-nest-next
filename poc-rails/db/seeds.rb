Task.find_or_create_by!(title: "Design system architecture") do |t|
  t.description = "Define the overall system architecture for the new platform"
  t.status = :done
  t.due_date = Date.today - 7
end

Task.find_or_create_by!(title: "Set up CI/CD pipeline") do |t|
  t.description = "Configure GitHub Actions for automated testing and deployment"
  t.status = :in_progress
  t.due_date = Date.today + 3
end

Task.find_or_create_by!(title: "Implement authentication") do |t|
  t.description = "Add JWT-based authentication with refresh tokens"
  t.status = :in_progress
  t.due_date = Date.today + 7
end

Task.find_or_create_by!(title: "Write API documentation") do |t|
  t.description = "Document all endpoints using OpenAPI 3.0 spec"
  t.status = :pending
  t.due_date = Date.today + 14
end

Task.find_or_create_by!(title: "Performance audit") do |t|
  t.description = "Profile database queries and optimize slow endpoints"
  t.status = :pending
  t.due_date = nil
end

puts "Seeded #{Task.count} tasks"

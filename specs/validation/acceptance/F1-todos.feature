Feature: F1 Todos

  @story-F1.1 @story-F1.7
  Rule: A todo needs a non-empty title

    Scenario: Adding a todo
      Given Maya has no todos
      When Maya adds a todo titled "Buy oat milk"
      Then her list shows "Buy oat milk" as not done

    @negative
    Scenario: An empty title is refused
      Given Maya has no todos
      When Maya tries to add a todo with an empty title
      Then her list still has no todos

  @story-F1.2
  Rule: Maya sees her todos in one list, newest first

    Scenario: Newest todo on top
      Given Maya has added "Send invoice to Acme" and then "Buy oat milk"
      When Maya opens her list
      Then "Buy oat milk" is listed above "Send invoice to Acme"

  @story-F1.2
  Rule: Only the owner sees a todo

    @negative
    Scenario: Another user's todos are not shown
      Given Maya has a todo "Book dentist appointment"
      When Ravi opens his list
      Then Ravi's list does not contain any todo of Maya's

  @story-F1.3
  Rule: A todo can be marked done and not done again

    Scenario: Completing and reopening a todo
      Given Maya has a todo "Renew library card" that is not done
      When Maya marks it done and then marks it not done
      Then the todo "Renew library card" is shown as not done

  @story-F1.4 @story-F1.7
  Rule: Maya can edit a todo's title but not blank it

    Scenario: Renaming a todo
      Given Maya has a todo "Buy milk"
      When Maya changes its title to "Buy oat milk"
      Then her list shows "Buy oat milk" and no "Buy milk"

    @negative
    Scenario: Blanking a title is refused
      Given Maya has a todo "Buy milk"
      When Maya tries to change its title to an empty one
      Then the todo is still titled "Buy milk"

  @story-F1.5
  Rule: Deleting a todo is permanent

    Scenario: Deleting a todo
      Given Maya has a list with exactly one todo "Buy oat milk"
      When Maya deletes "Buy oat milk"
      Then her list has no todos

  @story-F1.6
  Rule: An empty list shows an empty-list message

    Scenario: First visit
      Given Maya has no todos
      When Maya opens her list
      Then she sees a message that she has no todos yet

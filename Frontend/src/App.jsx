import { useState, useEffect } from 'react'
import personService from './services/persons'
import Notification from './components/Notifcations'
//import axios from 'axios'
const Filter=({filter, handleFilterChange})=>(
  <div>
    filter shown with <input value={filter} onChange={handleFilterChange}/>
  </div>
)

const PersonForm=({
  addPerson,
  newName,
  handleNewName,
  newNumber,
  handleNewNumber
}) => (
  <form onSubmit={addPerson}>
    <div>
      name: <input value={newName} onChange={handleNewName}/>
    </div>
    <div>
      number: <input value={newNumber} onChange={handleNewNumber}/>
    </div>
    <div>
      <button type="submit">add</button>
    </div>
  </form>
)

const Person=({person, deletePerson})=>{
  return (
    <div>{person.name} {person.number}
    <button onClick={()=> deletePerson(person.id, person.name)}>delete</button>
    </div>
  )
}

const Persons=({personsToShow, deletePerson})=>(
  <div>
    {personsToShow.map(person => (
      <Person key={person.id ?? person.name} person={person} deletePerson={deletePerson} />
    ))}
  </div>
)

const App = () => {
  const [persons, setPersons] = useState([]) 
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber]= useState('')
  const [filter, setFilter]=useState('')
  const [notification, setNotification]=useState(null)

  useEffect(() => {
    personService
      .getAll()
      .then(initialPersons => {
        setPersons(initialPersons)
      })
  }, [])

  const notify=(message, type='success')=>{
    setNotification({message, type})
    setTimeout(()=>{
      setNotification(null)
    },5000)
  }
  const addPerson=(event)=>{
    event.preventDefault()
    const existingPerson=persons.find(p=>p.name.toLowerCase()===newName.toLowerCase())
    if(existingPerson){
      const confirmUpdate=window.confirm(
        `${existingPerson.name} is already added to phonebook, replace the old number with a new one`
      )

    if (confirmUpdate){
      const changedPerson={...existingPerson, number: newNumber}
      personService
      .update(existingPerson.id, changedPerson)
      .then(returnedPerson=>{
        setPersons(
          persons.map(p=>(p.id!==existingPerson.id ? p:returnedPerson))
        )
        setNewName('')
        setNewNumber('')
        notify(`Updated ${returnedPerson.name}'s number`, 'success')
      })
      .catch(error=>{
        notify(
          `Information of ${existingPerson.name} has already been removed from the server`, 'error'
        )
        setPersons(persons.filter(p=>p.id!==existingPerson.id))
      })
      return
    }
    }

    const newObject={
      name: newName,
      number: newNumber
    }
    personService
    .create(newObject)
    .then(returnedPerson=>{
      setPersons(persons.concat(returnedPerson))
      setNewName('')
      setNewNumber('')
      notify(`Added ${returnedPerson.name}`, 'success')
    })

  }

  const deletePerson=(id,name)=>{
    if(window.confirm(`Delete ${name} ?`)){
      personService
      .remove(id)
      .then(()=>{
        setPersons(persons.filter(person=>person.id!==id))
        notify(`Deleted ${name}`, 'success')
      })
      .catch(erro=>{
        notify(
          `Information of ${name} has already been removed from server`,
          'error'
        )
        setPersons(persons.filter(person=>person.id!==id))
      })
    }
  }

  const handleNewName=(event)=>{
    setNewName(event.target.value)
  }

  const handleNewNumber=(event)=>{
    setNewNumber(event.target.value)
  }

  const handleFilterChange=(event)=>{
    setFilter(event.target.value)
  }

  const personsToShow=filter===''
  ? persons 
  : persons.filter(person=>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Filter filter={filter} handleFilterChange={handleFilterChange} />
      <h3>Add a new</h3>
      <PersonForm 
      addPerson={addPerson}
      newName={newName}
      newNumber={newNumber}
      handleNewName={handleNewName}
      handleNewNumber={handleNewNumber} />
      <h3>Numbers</h3>
      <Persons personsToShow={personsToShow} deletePerson={deletePerson}/>
    </div>
  )
}

export default App
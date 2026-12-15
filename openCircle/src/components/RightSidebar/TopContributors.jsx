import { Card, Spinner } from "react-bootstrap";
import { BsTrophyFill } from "react-icons/bs";
import { FaUserCircle } from "react-icons/fa";
import { useEffect, useState } from "react";

import { api } from "../../services/api";

import "./RightSidebar.css";


const TopContributors = () => {

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {

    const fetchUsers = async () => {

      try {

        const data = await api.getTopContributors();

        setUsers(data || []);

      } catch (error) {

        console.log(
          "Contributor error:",
          error.message
        );

      } finally {

        setLoading(false);

      }

    };


    fetchUsers();

  }, []);



  return (

    <Card className="contributors-card mb-3">

      <Card.Body>


        <div className="contributors-header">

          <BsTrophyFill className="contributors-trophy" />

          <h6>
            Top Contributors
          </h6>

        </div>



        {
          loading ?

          (
            <div className="contributors-loader">

              <Spinner size="sm" />

              <span>
                Loading contributors...
              </span>

            </div>
          )


          :

          users.length === 0 ?

          (
            <div className="empty-contributors">

              No contributors yet

            </div>
          )


          :

          (

            <div className="contributors-list">

              {
                users.map((user, index) => (

                  <div
                    className="contributor-item"
                    key={user._id}
                  >


                    <div className="rank">

                      #{index + 1}

                    </div>



                    {
                      user.avatar ?

                      (
                        <img
                          src={user.avatar}
                          alt={user.username}
                          className="contributor-avatar"
                        />
                      )

                      :

                      (
                        <FaUserCircle className="contributor-default-avatar" />
                      )

                    }



                    <div className="contributor-info">

                      <div className="contributor-name">

                        {user.username}

                      </div>


                      <div className="contributor-meta">

                        {user.postCount || 0} posts

                        {
                          user.karma !== undefined &&
                          (
                            <>
                              {" • "}
                              {user.karma} karma
                            </>
                          )
                        }

                      </div>


                    </div>


                  </div>

                ))
              }

            </div>

          )

        }


      </Card.Body>

    </Card>

  );

};


export default TopContributors;